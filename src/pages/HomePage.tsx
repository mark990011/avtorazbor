import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, MessageCircle, Phone, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { useLanguage } from '@/i18n/LanguageContext'
import { shop } from '@/config/shop'

export default function HomePage() {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = query.trim()
    navigate(value ? `/catalog?q=${encodeURIComponent(value)}` : '/catalog')
  }

  return (
    <div>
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

      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionTitle>{t('section.brands')}</SectionTitle>
        <EmptyState title={t('empty.data')} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <SectionTitle>{t('section.categories')}</SectionTitle>
        <EmptyState title={t('empty.data')} />
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        <div>
          <SectionTitle>{t('section.new')}</SectionTitle>
          <EmptyState title={t('empty.data')} />
        </div>
        <div>
          <SectionTitle>{t('section.popular')}</SectionTitle>
          <EmptyState title={t('empty.data')} />
        </div>
      </section>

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
