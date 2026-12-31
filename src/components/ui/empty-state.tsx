import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  title: string
  subtitle?: string
}

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 py-10 text-center">
      <Inbox className="h-8 w-8 text-muted-foreground/50" />
      <p className="mt-3 text-sm font-medium text-muted-foreground">{title}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-muted-foreground/70">{subtitle}</p>
      )}
    </div>
  )
}
