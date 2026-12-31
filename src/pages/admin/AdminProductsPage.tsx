import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { fetchBrands, fetchCategories, formatPrice, imageUrl } from '@/lib/api'
import { fetchAdminProducts } from '@/lib/admin-api'
import type { Brand, Category, Product, ProductStatus } from '@/lib/types'

const statusLabels: Record<ProductStatus, string> = {
  in_stock: 'В наличии',
  sold: 'Продано',
  hidden: 'Скрыт',
}

const statusVariants: Record<ProductStatus, 'secondary' | 'destructive' | 'outline'> = {
  in_stock: 'secondary',
  sold: 'destructive',
  hidden: 'outline',
}

const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>option]:bg-card'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [brandId, setBrandId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState<'' | ProductStatus>('')

  const load = useCallback(() => {
    setLoading(true)
    fetchAdminProducts({ search, brandId, categoryId, status }).then((result) => {
      setProducts(result)
      setLoading(false)
    })
  }, [search, brandId, categoryId, status])

  // Пауза 300 мс после ввода поиска, чтобы не дёргать базу на каждой букве
  useEffect(() => {
    const timer = setTimeout(load, 300)
    return () => clearTimeout(timer)
  }, [load])

  useEffect(() => {
    Promise.all([fetchBrands(), fetchCategories()]).then(([brandList, categoryList]) => {
      setBrands(brandList)
      setCategories(categoryList)
    })
  }, [])

  return (
    <div className="flex flex-col gap-4 pb-16">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">
          Товары <span className="text-sm font-normal text-muted-foreground">({products.length})</span>
        </h1>
        <Button asChild>
          <Link to="/admin/products/new">
            <Plus className="h-4 w-4" />
            Добавить
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Артикул, название, OEM…"
            className="pl-9"
          />
        </div>
        <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className={selectClass}>
          <option value="">Все марки</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>{brand.name_ru}</option>
          ))}
        </select>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={selectClass}>
          <option value="">Все категории</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name_ru}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as '' | ProductStatus)}
          className={selectClass}
        >
          <option value="">Любой статус</option>
          <option value="in_stock">В наличии</option>
          <option value="sold">Продано</option>
          <option value="hidden">Скрыт</option>
        </select>
      </div>

      {loading ? (
        <EmptyState title="Загружаем…" />
      ) : products.length === 0 ? (
        <EmptyState
          title="Товаров пока нет"
          subtitle="Нажми «Добавить», чтобы создать первый товар"
        />
      ) : (
        <div className="flex flex-col gap-3">
          {products.map((product) => {
            const mainImage =
              product.images?.find((img) => img.is_main) ?? product.images?.[0]
            return (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
              >
                {mainImage ? (
                  <img
                    src={imageUrl(mainImage.storage_path)}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="h-14 w-14 shrink-0 rounded-lg bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">
                    {product.article}
                    {product.oem_number ? ` · OEM ${product.oem_number}` : ''}
                  </p>
                  <p className="truncate text-sm font-medium">{product.name_ru}</p>
                  <p className="text-sm font-bold text-primary">
                    {formatPrice(product.price)}
                  </p>
                </div>
                <Badge variant={statusVariants[product.status]}>
                  {statusLabels[product.status]}
                </Badge>
                <Button asChild variant="outline" size="icon" aria-label="Редактировать">
                  <Link to={`/admin/products/${product.id}/edit`}>
                    <Pencil className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
