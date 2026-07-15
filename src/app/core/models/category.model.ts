export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  parentName: string | null;
  imageUrl: string | null;
  active: boolean;
  sortOrder: number;
}

export interface CategoryRequest {
  name: string;
  parentId?: number | null;
  imageUrl?: string | null;
  active: boolean;
  sortOrder: number;
}
