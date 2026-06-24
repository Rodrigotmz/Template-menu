export interface RestaurantSettings {
  id: number;
  name: string;
  description: string;
  logo_url: string;
  address: string;
  phone: string;
  whatsapp: string;
  schedule: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductWithCategory extends Product {
  category_name: string;
}

export interface CategoryWithProducts extends Category {
  products: Product[];
}

export interface AdminUser {
  id: number;
  username: string;
  password_hash: string;
}

export interface SessionPayload {
  adminId: number;
  username: string;
}

// Input types for create/update operations

export type CreateCategoryInput = {
  name: string;
  description: string;
  sort_order: number;
  is_visible: boolean;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export type CreateProductInput = {
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_visible: boolean;
  sort_order: number;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export type UpdateSettingsInput = Partial<
  Omit<RestaurantSettings, "id">
>;
