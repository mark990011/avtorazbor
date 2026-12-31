import { supabase } from './supabase'
import type { Brand, CarModel, Category, CarYear, Product } from './types'

// ВСЕ чтения базы данных для витрины идут через этот файл.
// Записи (CRM) — в lib/admin-api.ts.

export async function fetchBrands(): Promise<Brand[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('brands')
    .select('id, name_ru, name_tg, slug')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  if (error) {
    console.error('Ошибка загрузки марок:', error.message)
    return []
  }
  return (data ?? []) as Brand[]
}

export async function fetchModels(brandId?: string): Promise<CarModel[]> {
  if (!supabase) return []
  let request = supabase
    .from('car_models')
    .select('id, brand_id, name_ru, name_tg, slug')
    .eq('is_active', true)
    .order('name_ru', { ascending: true })
  if (brandId) request = request.eq('brand_id', brandId)
  const { data, error } = await request
  if (error) {
    console.error('Ошибка загрузки моделей:', error.message)
    return []
  }
  return (data ?? []) as CarModel[]
}

export async function fetchCategories(): Promise<Category[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('categories')
    .select('id, name_ru, name_tg, slug')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  if (error) {
    console.error('Ошибка загрузки категорий:', error.message)
    return []
  }
  return (data ?? []) as Category[]
}

export async function fetchYears(): Promise<CarYear[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('car_years')
    .select('id, year')
    .order('year', { ascending: false })
  if (error) {
    console.error('Ошибка загрузки годов:', error.message)
    return []
  }
  return (data ?? []) as CarYear[]
}

export interface CatalogFilters {
  query?: string
  brandId?: string
  categoryId?: string
  yearId?: string
  featured?: boolean
  sort?: 'new' | 'price_asc' | 'price_desc'
}

export const PRODUCT_SELECT =
  'id, article, name_ru, name_tg, brand_id, car_model_id, car_year_id, category_id, oem_number, price, condition_ru, condition_tg, description_ru, description_tg, status, is_featured, created_at, brand:brands(id, name_ru, name_tg, slug), car_model:car_models(id, name_ru, name_tg, slug), car_year:car_years(id, year), category:categories(id, name_ru, name_tg, slug), images:product_images(id, storage_path, is_main, sort_order)'

export async function fetchProducts(
  filters: CatalogFilters = {},
): Promise<Product[]> {
  if (!supabase) return []

  let request = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .neq('status', 'hidden')

  if (filters.brandId) request = request.eq('brand_id', filters.brandId)
  if (filters.categoryId) request = request.eq('category_id', filters.categoryId)
  if (filters.yearId) request = request.eq('car_year_id', filters.yearId)
  if (filters.featured) request = request.eq('is_featured', true)

  if (filters.query) {
    const term = `%${filters.query.trim()}%`
    request = request.or(
      `name_ru.ilike.${term},name_tg.ilike.${term},article.ilike.${term},oem_number.ilike.${term}`,
    )
  }

  if (filters.sort === 'price_asc') {
    request = request.order('price', { ascending: true })
  } else if (filters.sort === 'price_desc') {
    request = request.order('price', { ascending: false })
  } else {
    request = request.order('created_at', { ascending: false })
  }

  request = request.limit(60)

  const { data, error } = await request
  if (error) {
    console.error('Ошибка загрузки товаров:', error.message)
    return []
  }
  return (data ?? []) as unknown as Product[]
}

export async function fetchProductById(id: string): Promise<Product | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('id', id)
    .neq('status', 'hidden')
    .maybeSingle()
  if (error) {
    console.error('Ошибка загрузки товара:', error.message)
    return null
  }
  return (data as unknown as Product) ?? null
}

// Публичная ссылка на фото из хранилища Supabase
export function imageUrl(storagePath: string): string {
  if (!supabase) return ''
  return supabase.storage
    .from('product-images')
    .getPublicUrl(storagePath).data.publicUrl
}

// Цена в сомони: 12 500 сом.
export function formatPrice(price: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(price)} сом.`
}
