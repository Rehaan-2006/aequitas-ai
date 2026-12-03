import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, FileText, Scale, ShieldCheck } from 'lucide-react'
import { Alert } from '../components/Toast'
import { BackgroundBeams } from '../components/ui/background-beams'
import { useAuth } from '../lib/auth'

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: 'Independent claim-level citation verification' },
  { icon: Scale, text: 'Strict IRAC output grounded in US case-law chunks' },
  { icon: FileText, text: 'Action-gated drafting with human approval before export' },
]

export default function AuthPage({ initialMode = 'sign_in' }) {
  const { session, signIn, signInWithGoogle, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState(() => {
    const params = new URLSearchParams(location.search)
    return params.get('error_description') || params.get('error') || null
  })
  const [statusVariant, setStatusVariant] = useState('error')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const redirectTo = location.state?.from?.pathname || '/dashboard'

  if (session) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleGoogleSignIn() {
    setStatus(null)
    setGoogleLoading(true)
    try {
      await signInWithGoogle(redirectTo)
    } catch (err) {
      setStatusVariant('error')
      setStatus(err.message)
      setGoogleLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus(null)
    setLoading(true)
    try {
      if (mode === 'sign_in') {
        await signIn(email, password)
        navigate(redirectTo, { replace: true })
      } else {
        const data = await signUp(email, password)
        if (data?.session) {
          navigate(redirectTo, { replace: true })
        } else {
          setStatusVariant('success')
          setStatus('Account created. Check your email to confirm, then sign in.')
        }
      }
    } catch (err) {
      setStatusVariant('error')
      setStatus(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-white via-indigo-50/40 to-sky-50/40">
      <BackgroundBeams className="opacity-50" />
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div className="hidden space-y-6 md:block">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-[var(--accent)]">
            Aequitas AI Workspace
          </span>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-[var(--text-primary)] lg:text-4xl">
            Verified Legal Research, Built for Counsel.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Every legal claim is traced back to retrieved case law, checked for overruled precedent,
            and verified for claim polarity before it ever reaches your brief.
          </p>
          <div className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.text} className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{item.text}</span>
                </div>
              )
            })}
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)] shadow-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Switch between Gemini free-tier and OpenRouter models per request.</span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-xl ring-1 ring-slate-900/5">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {mode === 'sign_in' ? 'Sign in to Aequitas AI' : 'Create your account'}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {mode === 'sign_in'
              ? 'Enter your credentials to open your research workspace.'
              : 'Get started with US case-law research and drafting.'}
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-2xs transition-colors hover:bg-[var(--bg-elevated)] disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            <span className="text-xs text-[var(--text-muted)]">or continue with email</span>
            <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Email
              </label>
              <input
                type="email"
                placeholder="you@firm.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-sm transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {loading ? 'Working...' : mode === 'sign_in' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[var(--text-secondary)]">
            {mode === 'sign_in' ? (
              <>
                Need an account?{' '}
                <Link
                  to="/signup"
                  onClick={() => {
                    setMode('sign_up')
                    setStatus(null)
                  }}
                  className="font-medium text-[var(--accent)] hover:underline"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link
                  to="/login"
                  onClick={() => {
                    setMode('sign_in')
                    setStatus(null)
                  }}
                  className="font-medium text-[var(--accent)] hover:underline"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>

          {status && (
            <Alert variant={statusVariant} className="mt-4">
              {status}
            </Alert>
          )}
        </div>
      </div>
    </div>
  )
}
