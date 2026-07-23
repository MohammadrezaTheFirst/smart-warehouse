import type { ReactNode } from 'react'

export function StatCard({
  label,
  value,
  hint,
  accent = 'teal',
}: {
  label: string
  value: ReactNode
  hint?: string
  accent?: 'teal' | 'amber' | 'coral' | 'ink'
}) {
  const bar =
    accent === 'amber'
      ? 'bg-amber'
      : accent === 'coral'
        ? 'bg-coral'
        : accent === 'ink'
          ? 'bg-ink'
          : 'bg-teal'

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-paper/90 p-4 shadow-sm">
      <div className={`absolute inset-y-0 start-0 w-1 ${bar}`} />
      <p className="text-xs font-medium text-slate-mute">{label}</p>
      <p className="mt-1 font-display text-xl text-ink sm:text-2xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-mute">{hint}</p> : null}
    </div>
  )
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`rounded-3xl border border-line bg-paper/90 shadow-sm backdrop-blur ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/80 px-5 py-4 sm:px-6">
          <div>
            {title ? (
              <h2 className="font-display text-lg text-ink sm:text-xl">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-sm text-slate-mute">{subtitle}</p>
            ) : null}
          </div>
          {action}
        </div>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  )
}

export function EmptyState({
  title,
  body,
}: {
  title: string
  body: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-mist/50 px-4 py-10 text-center">
      <p className="font-display text-base text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-mute">{body}</p>
    </div>
  )
}

export function LoadingBlock({ label = 'در حال بارگذاری…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-mute">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-teal" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
