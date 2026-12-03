import { LogOut, Mail, SlidersHorizontal } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useWorkspace } from '../lib/workspace'

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const { selectedModel, getModelLabel } = useWorkspace()

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Profile</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Account details and workspace preferences.
      </p>

      <div className="mt-6 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs">
        <div className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Signed in email</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Selected LLM (from top-right profile menu)</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {getModelLabel(selectedModel) || 'Server default'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Session</p>
            <p className="text-xs text-[var(--text-muted)]">
              Additional account & workspace settings coming soon.
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
