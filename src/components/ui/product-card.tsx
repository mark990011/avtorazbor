import { Link } from 'react-router-dom'
import { ImageOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatPrice, imageUrl } from '@/lib/api'
import { useLanguage } from '@/i18n/LanguageContext'
import type { Product } from '@/lib/types'

export function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useLanguage()

  const name = lang === 'ru' ? product.name_ru : product.name_tg
  const mainImage =
    product.images?.find((img) => img.is_main) ?? product.images?.[0]

  const carLine =
    [
      product.brand
        ? lang === 'ru'
          ? product.brand.name_ru
          : product.brand.name_tg
        : null,
      product.car_model
        ? lang === 'ru'
          ? product.car_model.name_ru
          : product.car_model.name_tg
        : null,
      product.car_year?.year ?? null,
    ]
      .filter(Boolean)
      .join(' · ') || product.article

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/60"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {mainImage ? (
          <img
            src={imageUrl(mainImage.storage_path)}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOff className="h-8 w-8 text-muted-foreground/40" />
          </div>
        )}
        <div className="absolute right-2 top-2">
          {product.status === 'sold' ? (
            <Badge variant="destructive">{t('status.sold')}</Badge>
          ) : (
            <Badge variant="secondary">{t('status.inStock')}</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="truncate text-xs text-muted-foreground">{carLine}</p>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          {name}
        </h3>
        <p className="mt-auto text-base font-bold text-primary">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  )
}
