import { useAuth } from '../lib/auth'
import AppShell from './AppShell'
import PublicLayout from './PublicLayout'

/**
 * Renders AppShell when authenticated and PublicLayout when signed out.
 * Used for shared routes like /pricing so logged-in users keep their workspace nav.
 */
export default function SessionAwareLayout() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
        Loading...
      </div>
    )
  }

  return session ? <AppShell /> : <PublicLayout />
}
