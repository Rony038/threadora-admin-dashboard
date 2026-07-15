import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit {
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly totalPages = signal(0);
  readonly page = signal(0);
  keyword = '';

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.productService.list(this.keyword || undefined, this.page(), 20).subscribe({
      next: (result) => {
        this.products.set(result.content);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(): void {
    this.page.set(0);
    this.load();
  }

  goToPage(index: number): void {
    this.page.set(index);
    this.load();
  }

  remove(product: Product): void {
    if (!confirm(`Delete "${product.name}"? This removes all its variants and images too.`)) return;

    this.productService.delete(product.id).subscribe({ next: () => this.load() });
  }

  statusBadgeClass(status: string): string {
    if (status === 'ACTIVE') return 'badge-success';
    if (status === 'DRAFT') return 'badge-warning';
    return 'badge-muted';
  }
}
