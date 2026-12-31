import { supabase } from './supabase'
import { PRODUCT_SELECT } from './api'
import type { Product, ProductImage, ProductStatus } from './types'

// Все ИЗМЕНЕНИЯ данных (CRM) идут через этот файл.
// Чтение витрины — в lib/api.ts. Так разделение прав легче контролировать.

export type AdminResult<T = never> =
  | { ok: true; data?: T }
  | { ok: false; error: string }

// ---------- Сжатие фото перед загрузкой ----------

export async function compressImage(
  file: File,
  maxWidth = 1280,
  quality = 0.82,
): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'))
      reader.readAsDataURL(file)
    })
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Не удалось открыть изображение'))
      img.src = dataUrl
    })
    const scale = Math.min(1, maxWidth / image.width)
    if (scale === 1 && file.size < 400_000) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    )
    if (!blob) return file
    const name = `${file.name.replace(/\.[^.]+$/, '')}.jpg`
    return new File([blob], name, { type: 'image/jpeg' })
  } catch {
    return file // если сжатие не удалось — загружаем оригинал
  }
}

// ---------- Чтение списка товаров для CRM (включая скрытые) ----------

export interface AdminProductFilters {
  search?: string
  brandId?: string
  categoryId?: string
  status?: ProductStatus | ''
}

export async function fetchAdminProducts(
  filters: AdminProductFilters = {},
): Promise<Product[]> {
  if (!supabase) return []
  let request = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .order('created_at', { ascending: false })
  if (filters.status) request = request.eq('status', filters.status)
  if (filters.brandId) request = request.eq('brand_id', filters.brandId)
  if (filters.categoryId) request = request.eq('category_id', filters.categoryId)
  if (filters.search) {
    const term = `%${filters.search.trim()}%`
    request = request.or(
      `name_ru.ilike.${term},name_tg.ilike.${term},article.ilike.${term},oem_number.ilike.${term}`,
    )
  }
  request = request.limit(200)
  const { data, error } = await request
  if (error) {
    console.error('CRM: ошибка загрузки товаров:', error.message)
    return []
  }
  return (data ?? []) as unknown as Product[]
}

export async function fetchAdminProductById(
  id: string,
): Promise<Product | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    console.error('CRM: ошибка загрузки товара:', error.message)
    return null
  }
  return (data as unknown as Product) ?? null
}

// ---------- Создание и изменение товара ----------

export interface ProductInput {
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
}

export async function createProduct(
  input: ProductInput,
): Promise<AdminResult<Product>> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  // article передаём пустым: номер AP-000001 сгенерирует триггер базы
  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, article: '' })
    .select()
    .single()
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as Product }
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<AdminResult> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  const { error } = await supabase
    .from('products')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function deleteProduct(id: string): Promise<AdminResult> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  // Сначала удаляем файлы фото из хранилища, потом строки и товар
  const { data: images } = await supabase
    .from('product_images')
    .select('storage_path')
    .eq('product_id', id)
  const paths = (images ?? []).map((row) => row.storage_path as string)
  if (paths.length > 0) {
    await supabase.storage.from('product-images').remove(paths)
  }
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

// ---------- Фотографии ----------

export async function uploadProductImages(
  productId: string,
  files: File[],
  startOrder: number,
  hadImagesBefore: boolean,
): Promise<AdminResult> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  const rows: {
    product_id: string
    storage_path: string
    sort_order: number
    is_main: boolean
  }[] = []
  for (let i = 0; i < files.length; i++) {
    const compressed = await compressImage(files[i])
    const safeName = compressed.name.replace(/[^\w.-]/g, '_')
    const path = `${productId}/${Date.now()}-${i}-${safeName}`
    const { error } = await supabase.storage
      .from('product-images')
      .upload(path, compressed, {
        contentType: 'image/jpeg',
        upsert: false,
      })
    if (error) return { ok: false, error: `Фото ${i + 1}: ${error.message}` }
    rows.push({
      product_id: productId,
      storage_path: path,
      sort_order: startOrder + i,
      is_main: !hadImagesBefore && i === 0,
    })
  }
  if (rows.length > 0) {
    const { error } = await supabase.from('product_images').insert(rows)
    if (error) return { ok: false, error: error.message }
  }
  return { ok: true }
}

export async function deleteProductImage(
  image: ProductImage,
): Promise<AdminResult> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  await supabase.storage.from('product-images').remove([image.storage_path])
  const { error } = await supabase
    .from('product_images')
    .delete()
    .eq('id', image.id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function setMainImage(
  productId: string,
  imageId: string,
): Promise<AdminResult> {
  if (!supabase) return { ok: false, error: 'Supabase не подключён' }
  await supabase
    .from('product_images')
    .update({ is_main: false })
    .eq('product_id', productId)
  const { error } = await supabase
    .from('product_images')
    .update({ is_main: true })
    .eq('id', imageId)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}
