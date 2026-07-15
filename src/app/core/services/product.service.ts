import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Page,
  Product,
  ProductRequest,
  ProductVariantRequest,
  StockAdjustRequest,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly base = `${environment.apiUrl}/admin/products`;

  constructor(private http: HttpClient) {}

  list(keyword: string | undefined, page: number, size: number): Observable<Page<Product>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (keyword) params = params.set('keyword', keyword);
    return this.http.get<Page<Product>>(this.base, { params });
  }

  getById(id: number): Observable<Product> {
    // there's no admin-specific "get one" endpoint, but the public one returns
    // full variant/image detail regardless of who calls it
    return this.http.get<Product>(`${environment.apiUrl}/products/${id}`);
  }

  create(request: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.base, request);
  }

  update(id: number, request: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.base}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // ---------------- Variants ----------------

  addVariant(productId: number, request: ProductVariantRequest): Observable<Product> {
    return this.http.post<Product>(`${this.base}/${productId}/variants`, request);
  }

  updateVariant(productId: number, variantId: number, request: ProductVariantRequest): Observable<Product> {
    return this.http.put<Product>(`${this.base}/${productId}/variants/${variantId}`, request);
  }

  deleteVariant(productId: number, variantId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${productId}/variants/${variantId}`);
  }

  adjustStock(productId: number, variantId: number, request: StockAdjustRequest): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${productId}/variants/${variantId}/stock`, request);
  }

  // ---------------- Images ----------------

  uploadImage(
    productId: number,
    file: File,
    variantId?: number,
    setPrimary = false
  ): Observable<Product> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('setPrimary', String(setPrimary));
    if (variantId != null) {
      formData.append('variantId', String(variantId));
    }
    return this.http.post<Product>(`${this.base}/${productId}/images`, formData);
  }

  deleteImage(productId: number, imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${productId}/images/${imageId}`);
  }
}
