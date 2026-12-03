import { Link } from 'react-router-dom'
import { ArrowLeft, Scale } from 'lucide-react'
import { useAuth } from '../lib/auth'

export default function NotFoundPage() {
  const { session } = useAuth()

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <Scale className="h-6 w-6" />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          404 — Not Found
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          The route you requested does not exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={session ? '/dashboard' : '/'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{session ? 'Back to Dashboard' : 'Back to Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
