import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, MapPin, MessageCircle, Phone, Search, Tags } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { ProductCard } from '@/components/ui/product-card'
import { useLanguage } from '@/i18n/LanguageContext'
import { shop } from '@/config/shop'
import { fetchBrands, fetchCategories, fetchProducts } from '@/lib/api'
import type { Brand, Category, Product } from '@/lib/types'

export default function HomePage() {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetchBrands(),
      fetchCategories(),
      fetchProducts({ sort: 'new' }),
      fetchProducts({ featured: true }),
    ]).then(([brandList, categoryList, newList, featuredList]) => {
      if (cancelled) return
      setBrands(brandList)
      setCategories(categoryList)
      setNewProducts(newList.slice(0, 4))
      setFeaturedProducts(featuredList.slice(0, 4))
    })
    return () => {
      cancelled = true
    }
  }, [])

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = query.trim()
    navigate(value ? `/catalog?q=${encodeURIComponent(value)}` : '/catalog')
  }

  return (
    <div>
      {/* Баннер с поиском */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.81_0.15_80/0.12),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {t('hero.location')}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            {t('hero.title')}
          </h1>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            {t('hero.subtitle')}
          </p>

          <form onSubmit={submitSearch} className="mt-8 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                className="pl-9"
              />
            </div>
            <Button type="submit">{t('hero.searchButton')}</Button>
          </form>
        </div>
      </section>

      {/* Марки из базы данных */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionTitle>{t('section.brands')}</SectionTitle>
        {brands.length === 0 ? (
          <EmptyState title={t('empty.data')} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/catalog?brand=${brand.id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/60"
              >
                <Car className="h-5 w-5 shrink-0 text-primary" />
                <span className="truncate text-sm font-medium">
                  {lang === 'ru' ? brand.name_ru : brand.name_tg}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Категории из базы данных */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionTitle>{t('section.categories')}</SectionTitle>
        {categories.length === 0 ? (
          <EmptyState title={t('empty.data')} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/catalog?category=${category.id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/60"
              >
                <Tags className="h-5 w-5 shrink-0 text-primary" />
                <span className="truncate text-sm font-medium">
                  {lang === 'ru' ? category.name_ru : category.name_tg}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Новые и популярные товары */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        <div>
          <SectionTitle>{t('section.new')}</SectionTitle>
          {newProducts.length === 0 ? (
            <EmptyState title={t('empty.data')} />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
        <div>
          <SectionTitle>{t('section.popular')}</SectionTitle>
          {featuredProducts.length === 0 ? (
            <EmptyState title={t('empty.data')} />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Контакты */}
      <section className="mx-auto max-w-6xl px-4 py-8 pb-16">
        <SectionTitle>{t('section.contacts')}</SectionTitle>
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {lang === 'ru' ? shop.addressRu : shop.addressTg}
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                {shop.phone}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <Button variant="outline" asChild>
                <a
                  href={`tel:${shop.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  {t('action.call')}
                </a>
              </Button>
              <Button asChild>
                <a
                  href={`https://wa.me/${shop.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('action.whatsapp')}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 text-lg font-semibold sm:text-xl">{children}</h2>
}
