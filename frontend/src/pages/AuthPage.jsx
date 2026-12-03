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
  const { session, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState(null)
  const [statusVariant, setStatusVariant] = useState('error')
  const [loading, setLoading] = useState(false)

  const redirectTo = location.state?.from?.pathname || '/dashboard'

  if (session) {
    return <Navigate to={redirectTo} replace />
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

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              disabled={loading}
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
