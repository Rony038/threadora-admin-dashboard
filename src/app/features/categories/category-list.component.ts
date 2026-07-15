import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css',
})
export class CategoryListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly editingId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);

   form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    parentId: [null as number | null],
    active: [true],
    sortOrder: [0],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  // top-level categories only, for the "parent" dropdown - and excludes whichever
  // category is currently being edited, so it can't become its own parent
  topLevelOptions(): Category[] {
    return this.categories().filter((c) => c.parentId === null && c.id !== this.editingId());
  }

  startEdit(category: Category): void {
    this.editingId.set(category.id);
    this.form.setValue({
      name: category.name,
      parentId: category.parentId,
      active: category.active,
      sortOrder: category.sortOrder,
    });
  }

  startCreate(): void {
    this.editingId.set(0); // 0 = "creating new", distinct from null (no form open)
    this.form.reset({ name: '', parentId: null, active: true, sortOrder: 0 });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.errorMessage.set(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    const value = this.form.getRawValue();
    const isCreating = this.editingId() === 0;

    const request$ = isCreating
      ? this.categoryService.create(value)
      : this.categoryService.update(this.editingId()!, value);

    request$.subscribe({
      next: () => {
        this.editingId.set(null);
        this.load();
      },
      error: (err) => this.errorMessage.set(err.error?.message ?? 'Could not save this category.'),
    });
  }

  remove(category: Category): void {
    if (!confirm(`Delete "${category.name}"? This cannot be undone.`)) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => this.load(),
      error: (err) =>
        this.errorMessage.set(
          err.error?.message ?? 'Could not delete this category (it may still have products in it).'
        ),
    });
  }
}
