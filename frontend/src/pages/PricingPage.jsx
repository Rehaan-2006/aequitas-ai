import { Check } from 'lucide-react'
import { useToast } from '../components/Toast'
import { PRICING_PLANS } from '../config/pricing'
import { cn } from '../lib/utils'

export default function PricingPage() {
  const toast = useToast()

  function handlePlanSelect(plan) {
    toast.info(`${plan.name} credit subscriptions are coming soon.`)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-[var(--accent)]">
          Pricing Preview
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Simple Credit-Based Plans
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)] sm:text-base">
          Predictable per-query research and drafting credits for solo practitioners, boutique litigation firms, and public defenders.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              'flex flex-col justify-between rounded-2xl border bg-[var(--bg-surface)] p-7 shadow-xs',
              plan.highlighted
                ? 'border-[var(--accent)] ring-2 ring-indigo-500/15 shadow-md'
                : 'border-[var(--border-subtle)]',
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{plan.name}</h2>
                {plan.highlighted && (
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                    Popular
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-[var(--text-primary)]">{plan.price}</span>
                <span className="text-sm text-[var(--text-muted)]">{plan.period}</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[var(--accent)]">{plan.credits}</p>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">{plan.description}</p>

              <ul className="mt-6 space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handlePlanSelect(plan)}
              className={cn(
                'mt-8 w-full rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                plan.highlighted
                  ? 'bg-[var(--accent)] text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]'
                  : 'border border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
              )}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
