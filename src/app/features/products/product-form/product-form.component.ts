import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product, ProductVariant, ProductVariantRequest } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css',
})
export class ProductFormComponent implements OnInit {
  readonly assetsUrl = environment.assetsUrl;

  private fb = inject(FormBuilder).nonNullable;
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);


  productId: number | null = null; // null = create mode
  readonly product = signal<Product | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // ---- main product fields ----
  productForm = this.fb.group({
    name: ['', Validators.required],
    styleCode: [''],
    description: [''],
    brand: [''],
    categoryId: [null as number | null],
    basePrice: [0, [Validators.required, Validators.min(0)]],
    discountPrice: [null as number | null],
    status: ['DRAFT' as 'DRAFT' | 'ACTIVE' | 'INACTIVE'],
  });

  // ---- initial variants (create mode only) ----
  variantsArray = this.fb.array<FormGroup>([]);

  // ---- add-variant form (edit mode - adds one at a time to an existing product) ----
  newVariantForm = this.fb.group({
    color: [''],
    size: [''],
    sku: ['', Validators.required],
    priceOverride: [null as number | null],
    initialStock: [0],
    reorderLevel: [5],
  });

  // ---- stock adjustment - tracks which variant row has its mini-form open ----
  adjustingVariantId = signal<number | null>(null);
  stockAdjustForm = this.fb.group({
    changeQty: [0, Validators.required],
    reason: ['RESTOCK' as 'RESTOCK' | 'ADJUSTMENT' | 'RETURN'],
    note: [''],
  });

  // ---- image upload ----
  selectedFile: File | null = null;
  selectedFileVariantId: number | null = null;
  uploadingImage = signal(false);


  ngOnInit(): void {
    this.categoryService.getAll().subscribe((cats) => this.categories.set(cats));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.productId = Number(idParam);
      this.loadProduct();
    } else {
      this.addVariantRow(); // start create-mode with one blank variant row
    }
  }

  get isEditMode(): boolean {
    return this.productId !== null;
  }

  loadProduct(): void {
    this.loading.set(true);
    this.productService.getById(this.productId!).subscribe({
      next: (p) => {
        this.product.set(p);
        this.productForm.patchValue({
          name: p.name,
          styleCode: p.styleCode ?? '',
          description: p.description ?? '',
          brand: p.brand ?? '',
          categoryId: p.categoryId,
          basePrice: p.basePrice,
          discountPrice: p.discountPrice,
          status: p.status,
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  // ---------------- Create-mode variant rows ----------------

  addVariantRow(): void {
    this.variantsArray.push(
      this.fb.group({
        color: [''],
        size: [''],
        sku: ['', Validators.required],
        priceOverride: [null as number | null],
        initialStock: [0],
        reorderLevel: [5],
      })
    );
  }

  removeVariantRow(index: number): void {
    this.variantsArray.removeAt(index);
  }

  // ---------------- Save (create or update main fields) ----------------

  save(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.saving.set(true);

    const base = this.productForm.getRawValue();

    if (this.isEditMode) {
      this.productService.update(this.productId!, base).subscribe({
        next: () => {
          this.saving.set(false);
          this.successMessage.set('Product details saved.');
          this.loadProduct();
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not save changes.');
        },
      });
    } else {
      if (this.variantsArray.length === 0 || this.variantsArray.invalid) {
        this.saving.set(false);
        this.errorMessage.set('Add at least one variant with a SKU before creating the product.');
        this.variantsArray.markAllAsTouched();
        return;
      }

      const request = { ...base, variants: this.variantsArray.getRawValue() as ProductVariantRequest[]};
      this.productService.create(request).subscribe({
        next: (created) => {
          this.saving.set(false);
          this.router.navigate(['/products', created.id, 'edit']);
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not create this product.');
        },
      });
    }
  }

  // ---------------- Edit-mode: add a variant to an existing product ----------------

  addVariantToProduct(): void {
    if (this.newVariantForm.invalid) {
      this.newVariantForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.productService.addVariant(this.productId!, this.newVariantForm.getRawValue()).subscribe({
      next: (p) => {
        this.product.set(p);
        this.newVariantForm.reset({ color: '', size: '', sku: '', priceOverride: null, initialStock: 0, reorderLevel: 5 });
      },
      error: (err) => this.errorMessage.set(err.error?.message ?? 'Could not add this variant.'),
    });
  }

  deleteVariant(variant: ProductVariant): void {
    if (!confirm(`Delete variant ${variant.color ?? ''} ${variant.size ?? ''} (${variant.sku})?`)) return;

    this.productService.deleteVariant(this.productId!, variant.id).subscribe({
      next: () => this.loadProduct(),
      error: (err) => this.errorMessage.set(err.error?.message ?? 'Could not delete this variant.'),
    });
  }

  // ---------------- Stock adjustment ----------------

  openStockAdjust(variant: ProductVariant): void {
    this.adjustingVariantId.set(variant.id);
    this.stockAdjustForm.reset({ changeQty: 0, reason: 'RESTOCK', note: '' });
  }

  submitStockAdjust(): void {
    const variantId = this.adjustingVariantId();
    if (variantId === null || this.stockAdjustForm.invalid) return;

    this.productService.adjustStock(this.productId!, variantId, this.stockAdjustForm.getRawValue()).subscribe({
      next: (p) => {
        this.product.set(p);
        this.adjustingVariantId.set(null);
      },
      error: (err) => this.errorMessage.set(err.error?.message ?? 'Could not adjust stock.'),
    });
  }

  // ---------------- Images ----------------

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  uploadImage(setPrimary: boolean): void {
    if (!this.selectedFile) return;

    this.uploadingImage.set(true);
    this.productService
      .uploadImage(this.productId!, this.selectedFile, this.selectedFileVariantId ?? undefined, setPrimary)
      .subscribe({
        next: (p) => {
          this.product.set(p);
          this.uploadingImage.set(false);
          this.selectedFile = null;
        },
        error: (err) => {
          this.uploadingImage.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not upload this image.');
        },
      });
  }

  deleteImage(imageId: number): void {
    if (!confirm('Delete this image?')) return;

    this.productService.deleteImage(this.productId!, imageId).subscribe({
      next: () => this.loadProduct(),
      error: (err) => this.errorMessage.set(err.error?.message ?? 'Could not delete this image.'),
    });
  }

  imageUrl(path: string): string {
    return `${this.assetsUrl}${path}`;
  }
}
