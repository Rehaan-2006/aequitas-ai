import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2, PanelLeftClose, PanelLeftOpen, SlidersHorizontal } from 'lucide-react'
import ChatMessage from '../components/ChatMessage'
import ThreadSidebar from '../components/ThreadSidebar'
import { Alert, useToast } from '../components/Toast'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { cn } from '../lib/utils'
import { useWorkspace } from '../lib/workspace'

const SAMPLE_PROMPTS = [
  'Fourth amendment unreasonable search and seizure of vehicle without warrant',
  'When does qualified immunity protect an officer during a warrantless arrest?',
  'What is the standard for administrative exhaustion before filing suit?',
]

export default function ResearchPage() {
  const { accessToken } = useAuth()
  const { selectedModel, getModelLabel, activeThreadId, setActiveThreadId } = useWorkspace()
  const toast = useToast()

  const [threads, setThreads] = useState([])
  const [threadsLoading, setThreadsLoading] = useState(false)
  const [threadsError, setThreadsError] = useState(null)

  const [activeQuery, setActiveQuery] = useState('')
  const [activeResult, setActiveResult] = useState(null)
  const [activeModelUsed, setActiveModelUsed] = useState(null)
  const [threadLoading, setThreadLoading] = useState(false)
  const [threadLoadError, setThreadLoadError] = useState(null)

  const [query, setQuery] = useState('')
  const [jurisdiction, setJurisdiction] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [pendingQuery, setPendingQuery] = useState('')
  const [submitError, setSubmitError] = useState(null)

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const loadThreads = useCallback(async () => {
    if (!accessToken) return
    setThreadsLoading(true)
    setThreadsError(null)
    try {
      const data = await api.listThreads(accessToken)
      setThreads(data)
    } catch (err) {
      setThreadsError(err.message)
    } finally {
      setThreadsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    loadThreads()
  }, [loadThreads])

  const handleSelectThread = useCallback(
    async (threadId) => {
      setThreadLoadError(null)
      setSubmitError(null)
      setThreadLoading(true)
      try {
        const thread = await api.getThread(accessToken, threadId)
        setActiveThreadId(thread.id)
        setActiveQuery(thread.query)
        setActiveResult(thread.result)
        setActiveModelUsed(null)
      } catch (err) {
        setThreadLoadError(err.message)
      } finally {
        setThreadLoading(false)
      }
    },
    [accessToken, setActiveThreadId],
  )

  const initialThreadIdRef = useRef(activeThreadId)

  useEffect(() => {
    if (initialThreadIdRef.current) {
      handleSelectThread(initialThreadIdRef.current)
      initialThreadIdRef.current = null
    }
  }, [handleSelectThread])

  function handleNewChat() {
    setActiveThreadId(null)
    setActiveQuery('')
    setActiveResult(null)
    setActiveModelUsed(null)
    setThreadLoadError(null)
    setSubmitError(null)
  }

  async function handleFeedback(threadId, value) {
    try {
      await api.setFeedback(accessToken, threadId, value)
      loadThreads()
    } catch (err) {
      toast.error(err.message || 'Failed to save feedback')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!query.trim() || submitting) return

    const submittedText = query.trim()
    setSubmitError(null)
    setThreadLoadError(null)
    setSubmitting(true)
    setPendingQuery(submittedText)

    try {
      const response = await api.research(
        accessToken,
        {
          query: submittedText,
          jurisdiction: jurisdiction || null,
          date_from: dateFrom || null,
          date_to: dateTo || null,
        },
        selectedModel || null,
      )
      setActiveThreadId(response.thread_id)
      setActiveQuery(submittedText)
      setActiveResult(response.result)
      setActiveModelUsed(response.model_used || null)
      setQuery('')
      loadThreads()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
      setPendingQuery('')
    }
  }

  const activeModelLabel = getModelLabel(activeModelUsed)
  const currentHeaderModel = getModelLabel(selectedModel) || 'Server default'
  const hasFilters = Boolean(jurisdiction || dateFrom || dateTo)
  const canSubmit = Boolean(query.trim()) || submitting

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      <ThreadSidebar
        threads={threads}
        loading={threadsLoading}
        error={threadsError}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onNewChat={handleNewChat}
        onFeedback={handleFeedback}
        onRetry={loadThreads}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[var(--bg-primary)]">
        {/* Sub-header */}
        <div className="flex h-[52px] items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4 text-[var(--accent)]" />
              ) : (
                <PanelLeftOpen className="h-4 w-4 text-[var(--accent)]" />
              )}
              <span>{sidebarOpen ? 'Hide threads' : 'Past threads'}</span>
            </button>
            <h1 className="text-sm font-semibold text-[var(--text-primary)]">
              Legal Research Chat
            </h1>
          </div>
          <span className="truncate text-xs text-[var(--text-muted)]">
            Model: <strong className="text-[var(--text-secondary)]">{currentHeaderModel}</strong>
          </span>
        </div>

        {/* Main conversation scroll area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            {threadLoadError && (
              <Alert variant="error" title="Could not load thread">
                {threadLoadError}
              </Alert>
            )}

            {submitError && (
              <Alert variant="error" title="Research request failed">
                {submitError}
              </Alert>
            )}

            {threadLoading && (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                <span>Loading saved thread...</span>
              </div>
            )}

            {!threadLoading && submitting && (
              <div className="space-y-5">
                <div className="flex justify-end">
                  <div className="max-w-2xl rounded-2xl rounded-br-sm bg-[var(--accent)] px-4 py-3 text-sm text-[var(--accent-foreground)] shadow-xs">
                    {pendingQuery}
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-sm text-[var(--text-secondary)] shadow-xs">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                  <span>
                    Running pipeline (sanitization, query analysis, hybrid retrieval, reranking,
                    validity check, IRAC reasoning, citation verification)...
                  </span>
                </div>
              </div>
            )}

            {!threadLoading && !submitting && activeResult && (
              <ChatMessage
                query={activeQuery}
                result={activeResult}
                modelLabel={activeModelLabel}
                threadId={activeThreadId}
              />
            )}

            {!threadLoading && !submitting && !activeResult && (
              <div className="py-10 text-center">
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  Ask a US Case-Law Research Question
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
                  Answers are grounded in retrieved case chunks and independently verified before
                  display, or pick a past thread from the sidebar.
                </p>

                <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-2.5 text-left">
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setQuery(sample)}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)] shadow-2xs transition-colors hover:border-indigo-300 hover:bg-[var(--accent-soft)]/40 hover:text-[var(--text-primary)]"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating bottom input composer */}
        <div className="px-4 pt-2 pb-3 sm:px-6">
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            {showFilters && (
              <div className="mb-2 grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-sm sm:grid-cols-3">
                <input
                  placeholder="Jurisdiction (optional)"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
                />
                <input
                  type="date"
                  aria-label="Date from"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
                />
                <input
                  type="date"
                  aria-label="Date to"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 pt-3 pb-2.5 shadow-md ring-1 ring-slate-900/5 transition-all focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-indigo-500/15">
              <textarea
                placeholder="Ask a legal research question..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(e)
                  }
                }}
                rows={2}
                required
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />

              <div className="mt-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFilters((prev) => !prev)}
                    className={cn(
                      'relative inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors',
                      showFilters || hasFilters
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
                    )}
                    title="Jurisdiction & date filters"
                    aria-label="Toggle filters"
                    aria-expanded={showFilters}
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    {hasFilters && (
                      <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    )}
                  </button>
                  <span className="text-xs text-[var(--text-muted)]">
                    {currentHeaderModel}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !query.trim()}
                  aria-label="Run research"
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150',
                    canSubmit
                      ? 'cursor-pointer bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xs hover:bg-[var(--accent-hover)]'
                      : 'cursor-not-allowed bg-slate-200/70 text-slate-400',
                  )}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
              AI can make mistakes. Always verify citations and legal conclusions against primary sources.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
