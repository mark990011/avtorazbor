import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Star, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  fetchBrands,
  fetchCategories,
  fetchModels,
  fetchYears,
  imageUrl,
} from '@/lib/api'
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  fetchAdminProductById,
  setMainImage,
  updateProduct,
  uploadProductImages,
  type ProductInput,
} from '@/lib/admin-api'
import type {
  Brand,
  CarModel,
  CarYear,
  Category,
  ProductImage,
  ProductStatus,
} from '@/lib/types'
import { cn } from '@/lib/utils'

const labelClass = 'mb-1 block text-xs font-medium text-muted-foreground'
const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>option]:bg-card'
const textareaClass =
  'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50'

interface PendingImage {
  key: string
  file: File
  preview: string
}

export default function ProductFormPage() {
  const { productId } = useParams()
  const isEdit = Boolean(productId)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name_ru: '',
    name_tg: '',
    brand_id: '',
    car_model_id: '',
    car_year_id: '',
    category_id: '',
    oem_number: '',
    price: '',
    condition_ru: 'Б/у',
    condition_tg: 'Истифодашуда',
    description_ru: '',
    description_tg: '',
    status: 'in_stock' as ProductStatus,
    is_featured: false,
  })
  const [brands, setBrands] = useState<Brand[]>([])
  const [models, setModels] = useState<CarModel[]>([])
  const [years, setYears] = useState<CarYear[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [images, setImages] = useState<ProductImage[]>([])
  const [pending, setPending] = useState<PendingImage[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    Promise.all([fetchBrands(), fetchYears(), fetchCategories()]).then(
      ([brandList, yearList, categoryList]) => {
        setBrands(brandList)
        setYears(yearList)
        setCategories(categoryList)
      },
    )
  }, [])

  // Модели зависят от выбранной марки
  useEffect(() => {
    fetchModels(form.brand_id || undefined).then(setModels)
  }, [form.brand_id])

  // Режим редактирования: загружаем товар из базы
  useEffect(() => {
    if (!productId) return
    fetchAdminProductById(productId).then((product) => {
      if (!product) {
        setError('Товар не найден')
        setLoading(false)
        return
      }
      setForm({
        name_ru: product.name_ru,
        name_tg: product.name_tg,
        brand_id: product.brand_id ?? '',
        car_model_id: product.car_model_id ?? '',
        car_year_id: product.car_year_id ?? '',
        category_id: product.category_id ?? '',
        oem_number: product.oem_number ?? '',
        price: String(product.price),
        condition_ru: product.condition_ru,
        condition_tg: product.condition_tg,
        description_ru: product.description_ru ?? '',
        description_tg: product.description_tg ?? '',
        status: product.status,
        is_featured: product.is_featured,
      })
      setImages(product.images ?? [])
      setLoading(false)
    })
  }, [productId])

  const set = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }))

  const onFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (files.length > 0) {
      setPending((prev) => [
        ...prev,
        ...files.map((file, index) => ({
          key: `${Date.now()}-${index}`,
          file,
          preview: URL.createObjectURL(file),
        })),
      ])
    }
    event.target.value = ''
  }

  const removePending = (key: string) => {
    setPending((prev) => {
      const target = prev.find((item) => item.key === key)
      if (target) URL.revokeObjectURL(target.preview)
      return prev.filter((item) => item.key !== key)
    })
  }

  const removeImage = async (image: ProductImage) => {
    if (!window.confirm('Удалить это фото?')) return
    const result = await deleteProductImage(image)
    if (result.ok) {
      setImages((prev) => prev.filter((item) => item.id !== image.id))
    } else {
      setError(result.error)
    }
  }

  const makeMain = async (image: ProductImage) => {
    if (!productId) return
    const result = await setMainImage(productId, image.id)
    if (result.ok) {
      setImages((prev) =>
        prev.map((item) => ({ ...item, is_main: item.id === image.id })),
      )
    } else {
      setError(result.error)
    }
  }

  const removeProduct = async () => {
    if (!productId) return
    if (!window.confirm('Удалить товар вместе с фотографиями? Отменить нельзя.')) return
    const result = await deleteProduct(productId)
    if (result.ok) navigate('/admin/products')
    else setError(result.error)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    const priceNumber = Number(form.price.replace(',', '.'))
    if (!form.name_ru.trim() || !form.name_tg.trim()) {
      setError('Укажите название на русском и таджикском')
      return
    }
    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      setError('Укажите цену больше нуля')
      return
    }

    const payload: ProductInput = {
      name_ru: form.name_ru.trim(),
      name_tg: form.name_tg.trim(),
      brand_id: form.brand_id || null,
      car_model_id: form.car_model_id || null,
      car_year_id: form.car_year_id || null,
      category_id: form.category_id || null,
      oem_number: form.oem_number.trim() || null,
      price: priceNumber,
      condition_ru: form.condition_ru.trim() || 'Б/у',
      condition_tg: form.condition_tg.trim() || 'Истифодашуда',
      description_ru: form.description_ru.trim() || null,
      description_tg: form.description_tg.trim() || null,
      status: form.status,
      is_featured: form.is_featured,
    }

    setSaving(true)
    try {
      let id = productId
      if (isEdit && id) {
        const result = await updateProduct(id, payload)
        if (!result.ok) throw new Error(result.error)
      } else {
        const result = await createProduct(payload)
        if (!result.ok) throw new Error(result.error)
        id = result.data?.id ?? null
      }
      if (!id) throw new Error('Не удалось определить товар')
      if (pending.length > 0) {
        const upload = await uploadProductImages(
          id,
          pending.map((item) => item.file),
          images.length,
          images.length === 0,
        )
        if (!upload.ok) throw new Error(upload.error)
      }
      navigate('/admin/products')
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Не удалось сохранить',
      )
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Загружаем…</p>
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6 pb-16">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">
          {isEdit ? 'Редактирование товара' : 'Новый товар'}
        </h1>
        {isEdit && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={removeProduct}
          >
            <Trash2 className="h-4 w-4" />
            Удалить
          </Button>
        )}
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <section className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Название (рус) *</label>
          <Input value={form.name_ru} onChange={(e) => set('name_ru', e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>Название (тоҷикӣ) *</label>
          <Input value={form.name_tg} onChange={(e) => set('name_tg', e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>Марка</label>
          <select
            value={form.brand_id}
            onChange={(e) => {
              set('brand_id', e.target.value)
              set('car_model_id', '')
            }}
            className={selectClass}
          >
            <option value="">— не указана —</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>{brand.name_ru}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Модель</label>
          <select
            value={form.car_model_id}
            onChange={(e) => set('car_model_id', e.target.value)}
            className={selectClass}
          >
            <option value="">— не указана —</option>
            {models.map((model) => (
              <option key={model.id} value={model.id}>{model.name_ru}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Год выпуска</label>
          <select
            value={form.car_year_id}
            onChange={(e) => set('car_year_id', e.target.value)}
            className={selectClass}
          >
            <option value="">— не указан —</option>
            {years.map((year) => (
              <option key={year.id} value={year.id}>{year.year}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Категория</label>
          <select
            value={form.category_id}
            onChange={(e) => set('category_id', e.target.value)}
            className={selectClass}
          >
            <option value="">— не указана —</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name_ru}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>OEM-номер</label>
          <Input value={form.oem_number} onChange={(e) => set('oem_number', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Цена, сомони *</label>
          <Input inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>Состояние (рус)</label>
          <Input value={form.condition_ru} onChange={(e) => set('condition_ru', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Состояние (тоҷикӣ)</label>
          <Input value={form.condition_tg} onChange={(e) => set('condition_tg', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Статус</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value as ProductStatus)}
            className={selectClass}
          >
            <option value="in_stock">В наличии</option>
            <option value="sold">Продано</option>
            <option value="hidden">Скрыт</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_featured}
            onChange={(e) => set('is_featured', e.target.checked)}
            className="size-4"
          />
          Популярный (показывать на главной)
        </label>
        <div className="sm:col-span-2">
          <label className={labelClass}>Описание (рус)</label>
          <textarea rows={3} className={textareaClass} value={form.description_ru} onChange={(e) => set('description_ru', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Описание (тоҷикӣ)</label>
          <textarea rows={3} className={textareaClass} value={form.description_tg} onChange={(e) => set('description_tg', e.target.value)} />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">Фотографии</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="relative aspect-square overflow-hidden rounded-lg border border-border"
            >
              <img src={imageUrl(image.storage_path)} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-background/80 p-1">
                <button
                  type="button"
                  title="Сделать главным"
                  onClick={() => makeMain(image)}
                  className={cn('rounded p-1', image.is_main ? 'text-primary' : 'text-muted-foreground')}
                >
                  <Star className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Удалить"
                  onClick={() => removeImage(image)}
                  className="rounded p-1 text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {pending.map((item) => (
            <div
              key={item.key}
              className="relative aspect-square overflow-hidden rounded-lg border border-dashed border-primary/60"
            >
              <img src={item.preview} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                title="Убрать из списка"
                onClick={() => removePending(item.key)}
                className="absolute right-1 top-1 rounded bg-background/80 p-1 text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
          >
            <Upload className="h-5 w-5" />
            <span className="text-xs">Добавить</span>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={onFilesChange}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Фото сжимаются до 1280 px прямо на телефоне перед загрузкой — быстрее и экономит место.
        </p>
      </section>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Сохраняем…' : 'Сохранить товар'}
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate('/admin/products')}>
          Отмена
        </Button>
      </div>
    </form>
  )
}
