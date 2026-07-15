export interface ProductVariant {
  id: number;
  color: string | null;
  size: string | null;
  sku: string;
  effectivePrice: number;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderLevel: number;
  active: boolean;
}

export interface ProductImage {
  id: number;
  variantId: number | null;
  imageUrl: string;
  primary: boolean;
  sortOrder: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  styleCode: string | null;
  description: string | null;
  brand: string | null;
  categoryId: number | null;
  categoryName: string | null;
  basePrice: number;
  discountPrice: number | null;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE';
  images: ProductImage[];
  variants: ProductVariant[];
  totalAvailableQuantity: number;
  availableColors: string[];
  availableSizes: string[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ProductVariantRequest {
  color?: string | null;
  size?: string | null;
  sku: string;
  priceOverride?: number | null;
  initialStock?: number;
  reorderLevel?: number;
  active?: boolean;
}

export interface ProductRequest {
  name: string;
  styleCode?: string | null;
  description?: string | null;
  brand?: string | null;
  categoryId?: number | null;
  basePrice: number;
  discountPrice?: number | null;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE';
  variants?: ProductVariantRequest[];
}

export interface StockAdjustRequest {
  changeQty: number;
  reason: 'RESTOCK' | 'ADJUSTMENT' | 'RETURN';
  note?: string;
}
