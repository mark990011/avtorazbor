import { MapPin, MessageCircle, Phone } from 'lucide-react'
import { useLanguage } from '@/i18n/LanguageContext'
import { shop } from '@/config/shop'

export function Footer() {
  const { t, lang } = useLanguage()

  return (
    <footer className="border-t border-border bg-card/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest">
            {lang === 'ru' ? shop.nameRu : shop.nameTg}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('hero.subtitle')}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold">{t('footer.address')}</p>
          <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            {lang === 'ru' ? shop.addressRu : shop.addressTg}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold">{t('footer.phone')}</p>
          <a
            href={`tel:${shop.phone.replace(/[^+\d]/g, '')}`}
            className="mt-2 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <Phone className="h-4 w-4" />
            {shop.phone}
          </a>
          <a
            href={`https://wa.me/${shop.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {lang === 'ru' ? shop.nameRu : shop.nameTg}.{' '}
        {t('footer.rights')}
      </div>
    </footer>
  )
}
