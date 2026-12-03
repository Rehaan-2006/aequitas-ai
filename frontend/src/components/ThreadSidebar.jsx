import { MessageSquarePlus, PanelLeftClose, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { Alert } from './Toast'
import { cn } from '../lib/utils'

export default function ThreadSidebar({
  threads,
  loading,
  error,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onFeedback,
  onRetry,
  open,
  onClose,
}) {
  if (!open) return null

  function renderBody(closeOnSelect) {
    return (
      <div className="flex h-full flex-col bg-[var(--bg-surface)]">
        <div className="flex h-[52px] items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3">
          <button
            type="button"
            onClick={() => {
              onNewChat()
              if (closeOnSelect) onClose?.()
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-foreground)] shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>New chat</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            aria-label="Collapse past threads"
            title="Collapse past threads"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between px-3.5 pt-3 pb-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Past threads
          </span>
          {loading && <span className="text-xs text-[var(--text-muted)]">Loading...</span>}
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 pb-4">
          {error && (
            <Alert variant="error" className="mx-1 my-2">
              <div>{error}</div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-1.5 font-medium underline"
                >
                  Retry
                </button>
              )}
            </Alert>
          )}

          {!loading && !error && threads.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-[var(--text-muted)]">
              No threads yet. Ask a legal research question to start.
            </p>
          )}

          <ul className="space-y-1">
            {threads.map((t) => {
              const isActive = t.id === activeThreadId
              return (
                <li
                  key={t.id}
                  className={cn(
                    'rounded-xl border transition-colors',
                    isActive
                      ? 'border-indigo-200 bg-[var(--accent-soft)]'
                      : 'border-transparent hover:bg-[var(--bg-elevated)]',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectThread(t.id)
                      if (closeOnSelect) onClose?.()
                    }}
                    className="w-full px-3 pt-2.5 pb-1.5 text-left"
                  >
                    <p
                      className={cn(
                        'line-clamp-2 text-sm font-medium',
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]',
                      )}
                    >
                      {t.query}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {new Date(t.created_at).toLocaleString()}
                    </p>
                  </button>

                  <div className="flex items-center gap-1.5 px-3 pb-2">
                    <button
                      type="button"
                      onClick={() => onFeedback(t.id, 1)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition-colors',
                        t.feedback === 1
                          ? 'bg-emerald-100 font-medium text-emerald-800'
                          : 'text-[var(--text-muted)] hover:bg-white hover:text-[var(--text-primary)]',
                      )}
                      aria-label="Upvote thread"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      <span>{t.feedback === 1 ? 'Upvoted' : 'Upvote'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onFeedback(t.id, -1)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition-colors',
                        t.feedback === -1
                          ? 'bg-red-100 font-medium text-red-800'
                          : 'text-[var(--text-muted)] hover:bg-white hover:text-[var(--text-primary)]',
                      )}
                      aria-label="Downvote thread"
                    >
                      <ThumbsDown className="h-3 w-3" />
                      <span>{t.feedback === -1 ? 'Downvoted' : 'Downvote'}</span>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-[var(--border-subtle)] md:block lg:w-80">
        {renderBody(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      <div className="fixed inset-0 z-50 flex md:hidden">
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]">
            <span>Research History</span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-[var(--bg-elevated)]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1">{renderBody(true)}</div>
        </aside>
      </div>
    </>
  )
}
