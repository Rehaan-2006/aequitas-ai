import { Link } from 'react-router-dom'
import { ArrowRight, FileCheck2, FileText, Search, ShieldCheck } from 'lucide-react'
import { useToast } from './Toast'
import { cn } from '../lib/utils'

const SERVICE_ICONS = {
  research: Search,
  draft: FileText,
  audit: ShieldCheck,
  'export-docs': FileCheck2,
}

export default function ServiceCard({ service }) {
  const toast = useToast()
  const Icon = SERVICE_ICONS[service.id] || Search
  const isComingSoon = service.status === 'coming_soon'

  const cardBody = (
    <div
      className={cn(
        'flex h-full flex-col justify-between rounded-2xl border bg-[var(--bg-surface)] p-6 shadow-xs transition-colors',
        isComingSoon
          ? 'border-[var(--border-subtle)] opacity-85'
          : 'border-[var(--border-subtle)] hover:border-indigo-300',
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl',
              isComingSoon
                ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                : 'bg-[var(--accent-soft)] text-[var(--accent)]',
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              isComingSoon
                ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                : 'bg-emerald-50 text-emerald-700',
            )}
          >
            {service.badge}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
          {service.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {service.description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-1.5 text-sm font-medium">
        {isComingSoon ? (
          <span className="text-[var(--text-muted)]">Coming soon</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
            Open workspace <ArrowRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  )

  if (isComingSoon) {
    return (
      <button
        type="button"
        onClick={() => toast.info(`${service.title} is coming soon.`)}
        className="block h-full w-full text-left"
      >
        {cardBody}
      </button>
    )
  }

  return (
    <Link to={service.to} className="block h-full">
      {cardBody}
    </Link>
  )
}
