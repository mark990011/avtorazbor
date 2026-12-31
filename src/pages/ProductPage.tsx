import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ImageOff, MessageCircle, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/i18n/LanguageContext'
import { shop } from '@/config/shop'
import { fetchProductById, formatPrice, imageUrl } from '@/lib/api'
import type { Product } from '@/lib/types'

export default function ProductPage() {
  const { productId = '' } = useParams()
  const { lang, t } = useLanguage()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchProductById(productId).then((result) => {
      if (cancelled) return
      setProduct(result)
      setLoading(false)
      if (result?.images) {
        const mainIndex = result.images.findIndex((img) => img.is_main)
        setActiveImage(mainIndex >= 0 ? mainIndex : 0)
      }
    })
    return () => {
      cancelled = true
    }
  }, [productId])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState title={t('common.loading')} />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState title={t('product.notFound')} />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/catalog">{t('product.backToCatalog')}</Link>
          </Button>
        </div>
      </div>
    )
  }

  const name = lang === 'ru' ? product.name_ru : product.name_tg
  const description =
    (lang === 'ru' ? product.description_ru : product.description_tg) ?? ''
  const condition = lang === 'ru' ? product.condition_ru : product.condition_tg
  const images = product.images ?? []
  const currentImage = images[activeImage]

  const whatsappText = encodeURIComponent(
    lang === 'ru'
      ? `Здравствуйте! Интересует деталь: ${name} (${product.article})`
      : `Салом! Ман ба ин деталь таваҷҷуҳ дорам: ${name} (${product.article})`,
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('product.backToCatalog')}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Фотографии */}
        <div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
            {currentImage ? (
              <img
                src={imageUrl(currentImage.storage_path)}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageOff className="h-10 w-10 text-muted-foreground/40" />
              </div>
            )}
            <div className="absolute right-3 top-3">
              {product.status === 'sold' ? (
                <Badge variant="destructive">{t('status.sold')}</Badge>
              ) : (
                <Badge variant="secondary">{t('status.inStock')}</Badge>
              )}
            </div>
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((img, index) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    'h-16 w-16 shrink-0 overflow-hidden rounded-lg border',
                    index === activeImage
                      ? 'border-primary'
                      : 'border-border opacity-70 hover:opacity-100',
                  )}
                >
                  <img
                    src={imageUrl(img.storage_path)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Информация о товаре */}
        <div>
          <h1 className="text-2xl font-bold leading-tight">{name}</h1>

          <div className="mt-4">
            <InfoRow label={t('product.article')} value={product.article} />
            {product.oem_number && (
              <InfoRow label={t('product.oem')} value={product.oem_number} />
            )}
            {product.brand && (
              <InfoRow
                label={t('product.brand')}
                value={lang === 'ru' ? product.brand.name_ru : product.brand.name_tg}
              />
            )}
            {product.car_model && (
              <InfoRow
                label={t('product.model')}
                value={lang === 'ru' ? product.car_model.name_ru : product.car_model.name_tg}
              />
            )}
            {product.car_year && (
              <InfoRow label={t('product.year')} value={String(product.car_year.year)} />
            )}
            {product.category && (
              <InfoRow
                label={t('product.category')}
                value={lang === 'ru' ? product.category.name_ru : product.category.name_tg}
              />
            )}
            <InfoRow label={t('product.condition')} value={condition} />
          </div>

          <p className="mt-6 text-3xl font-bold text-primary">
            {formatPrice(product.price)}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1">
              <a
                href={`https://wa.me/${shop.whatsapp}?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                {t('action.whatsapp')}
              </a>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <a href={`tel:${shop.phone.replace(/[^+\d]/g, '')}`}>
                <Phone className="h-4 w-4" />
                {t('action.call')}
              </a>
            </Button>
          </div>

          {description && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {t('product.description')}
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
                {description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  )
}
