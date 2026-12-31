import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui/empty-state'
import { useLanguage } from '@/i18n/LanguageContext'

export default function CatalogPage() {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">{t('catalog.title')}</h1>
      {query && (
        <p className="mt-2 text-sm text-muted-foreground">
          {t('common.search')}: «{query}»
        </p>
      )}
      <div className="mt-6">
        <EmptyState title={t('catalog.stage')} subtitle={t('empty.data')} />
      </div>
    </div>
  )
}
