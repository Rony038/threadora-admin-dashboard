export interface SalesSummary {
  from: string;
  to: string;
  totalOrders: number;
  totalItemsSold: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface DailySalesPoint {
  date: string;
  orderCount: number;
  revenue: number;
}

export interface TopProduct {
  productId: number;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface LowStockItem {
  variantId: number;
  productId: number;
  productName: string;
  color: string | null;
  size: string | null;
  sku: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderLevel: number;
}
