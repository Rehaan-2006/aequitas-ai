import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, CreditCard, LogOut, User } from 'lucide-react'
import ModelSelector from './ModelSelector'
import { useAuth } from '../lib/auth'
import { useWorkspace } from '../lib/workspace'
import { cn } from '../lib/utils'

export default function ProfileMenu() {
  const { user, accessToken, signOut } = useAuth()
  const { selectedModel, setSelectedModel, setModels } = useWorkspace()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const initial = (user?.email?.[0] || 'U').toUpperCase()

  useEffect(() => {
    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 pr-2.5 pl-1 text-sm text-[var(--text-primary)] shadow-xs transition-colors hover:border-[var(--accent)]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]">
          {initial}
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Keep mounted so ModelSelector loads /api/models and initializes default selection immediately */}
      <div
        role="menu"
        className={cn(
          'absolute right-0 z-50 mt-2 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xl ring-1 ring-slate-900/5',
          open ? 'block' : 'hidden',
        )}
      >
        <div className="border-b border-[var(--border-subtle)] pb-2.5">
          <p className="text-xs text-[var(--text-muted)]">Signed in as</p>
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">{user?.email}</p>
        </div>

        <div className="border-b border-[var(--border-subtle)] py-3">
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Active Model
          </label>
          <div className="[&_select]:w-full [&_select]:max-w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border-strong)] [&_select]:bg-[var(--bg-elevated)] [&_select]:px-2.5 [&_select]:py-1.5 [&_select]:text-xs [&_select]:text-[var(--text-primary)]">
            <ModelSelector
              accessToken={accessToken}
              value={selectedModel}
              onChange={setSelectedModel}
              onModelsLoaded={setModels}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1 pt-2">
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </Link>
          <Link
            to="/pricing"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <CreditCard className="h-4 w-4" />
            <span>Pricing</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              signOut()
            }}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
