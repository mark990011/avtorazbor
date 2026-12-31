// Типы строк базы данных (повторяют схему таблиц в Supabase)

export interface Brand {
  id: string
  name_ru: string
  name_tg: string
  slug: string
}

export interface Category {
  id: string
  name_ru: string
  name_tg: string
  slug: string
}

export interface CarYear {
  id: string
  year: number
}

export interface CarModel {
  id: string
  brand_id: string
  name_ru: string
  name_tg: string
  slug: string
}

export interface ProductImage {
  id: string
  storage_path: string
  is_main: boolean
  sort_order: number
}

export type ProductStatus = 'in_stock' | 'sold' | 'hidden'

export interface Product {
  id: string
  article: string
  name_ru: string
  name_tg: string
  brand_id: string | null
  car_model_id: string | null
  car_year_id: string | null
  category_id: string | null
  oem_number: string | null
  price: number
  condition_ru: string
  condition_tg: string
  description_ru: string | null
  description_tg: string | null
  status: ProductStatus
  is_featured: boolean
  created_at: string
  brand?: Brand | null
  car_model?: CarModel | null
  car_year?: CarYear | null
  category?: Category | null
  images?: ProductImage[]
}
