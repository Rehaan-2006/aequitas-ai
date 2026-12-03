import Footer from '../components/Footer'
import ServiceCard from '../components/ServiceCard'
import { HoverEffect } from '../components/ui/card-hover-effect'
import { SERVICES } from '../config/services'
import { useAuth } from '../lib/auth'
import { useWorkspace } from '../lib/workspace'

export default function DashboardPage() {
  const { user } = useAuth()
  const { selectedModel, getModelLabel } = useWorkspace()
  const activeLabel = getModelLabel(selectedModel) || 'Server default'

  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
              Choose a service below to run verified US case-law research or draft documents from your saved threads.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)] shadow-xs">
            Active model:{' '}
            <span className="font-semibold text-[var(--text-primary)]">{activeLabel}</span>
          </div>
        </div>

        <div className="mt-8">
          <HoverEffect
            items={SERVICES}
            renderItem={(service) => <ServiceCard service={service} />}
          />
        </div>
      </div>

      <Footer />
    </div>
  )
}
