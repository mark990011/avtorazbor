import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { ProductCard } from '@/components/ui/product-card'
import { useLanguage } from '@/i18n/LanguageContext'
import { fetchBrands, fetchCategories, fetchProducts, fetchYears } from '@/lib/api'
import type { Brand, Category, CarYear, Product } from '@/lib/types'

type SortValue = 'new' | 'price_asc' | 'price_desc'

const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>option]:bg-card'

export default function CatalogPage() {
  const { t, lang } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const brandId = searchParams.get('brand') ?? ''
  const categoryId = searchParams.get('category') ?? ''
  const yearId = searchParams.get('year') ?? ''
  const sort = (searchParams.get('sort') ?? 'new') as SortValue

  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [years, setYears] = useState<CarYear[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(query)

  // Справочники для фильтров загружаем один раз
  useEffect(() => {
    Promise.all([fetchBrands(), fetchCategories(), fetchYears()]).then(
      ([brandList, categoryList, yearList]) => {
        setBrands(brandList)
        setCategories(categoryList)
        setYears(yearList)
      },
    )
  }, [])

  // Товары перезагружаем при любом изменении фильтров
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchProducts({
      query: query || undefined,
      brandId: brandId || undefined,
      categoryId: categoryId || undefined,
      yearId: yearId || undefined,
      sort,
    }).then((result) => {
      if (cancelled) return
      setProducts(result)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [query, brandId, categoryId, yearId, sort])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParam('q', searchInput.trim())
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">{t('catalog.title')}</h1>

      {/* Панель фильтров */}
      <div className="mt-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <form onSubmit={submitSearch} className="flex gap-2 lg:col-span-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t('hero.searchPlaceholder')}
              className="pl-9"
            />
          </div>
          <Button type="submit" size="icon" aria-label={t('common.search')}>
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <select
          value={brandId}
          onChange={(event) => updateParam('brand', event.target.value)}
          className={selectClass}
          aria-label={t('filter.brand')}
        >
          <option value="">{t('filter.allBrands')}</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {lang === 'ru' ? brand.name_ru : brand.name_tg}
            </option>
          ))}
        </select>

        <select
          value={categoryId}
          onChange={(event) => updateParam('category', event.target.value)}
          className={selectClass}
          aria-label={t('filter.category')}
        >
          <option value="">{t('filter.allCategories')}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {lang === 'ru' ? category.name_ru : category.name_tg}
            </option>
          ))}
        </select>

        <select
          value={yearId}
          onChange={(event) => updateParam('year', event.target.value)}
          className={selectClass}
          aria-label={t('filter.year')}
        >
          <option value="">{t('filter.allYears')}</option>
          {years.map((year) => (
            <option key={year.id} value={year.id}>
              {year.year}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) => updateParam('sort', event.target.value)}
          className={selectClass}
          aria-label={t('sort.new')}
        >
          <option value="new">{t('sort.new')}</option>
          <option value="price_asc">{t('sort.priceAsc')}</option>
          <option value="price_desc">{t('sort.priceDesc')}</option>
        </select>
      </div>

      {/* Результаты */}
      <div className="mt-6">
        {loading ? (
          <EmptyState title={t('common.loading')} />
        ) : products.length === 0 ? (
          <EmptyState
            title={t('catalog.noProducts')}
            subtitle={t('catalog.noProductsHint')}
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {t('catalog.found')}: {products.length}
            </p>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
