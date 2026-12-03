import { cn } from '../../lib/utils'

export function BentoGrid({ className, children }) {
  return (
    <div
      className={cn(
        'mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function BentoGridItem({ className, title, description, header, icon }) {
  return (
    <div
      className={cn(
        'group flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md',
        className,
      )}
    >
      {header}
      <div>
        {icon && <div className="mb-2.5 text-[var(--accent)]">{icon}</div>}
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
    </div>
  )
}
