import { FilePlus2, PanelLeftClose, Trash2, X } from 'lucide-react'
import { cn } from '../lib/utils'

export default function DraftSidebar({
  drafts,
  activeDraftId,
  onSelectDraft,
  onNewDraft,
  onDeleteDraft,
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
              onNewDraft()
              if (closeOnSelect) onClose?.()
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-foreground)] shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>New draft</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            aria-label="Collapse past drafts"
            title="Collapse past drafts"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="px-3.5 pt-3 pb-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Past drafts
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 pb-4">
          {drafts.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-[var(--text-muted)]">
              No drafts saved in this browser yet. Generate a draft to see it here.
            </p>
          )}

          <ul className="space-y-1">
            {drafts.map((item) => {
              const isActive = item.draft_id === activeDraftId
              const status = item.draft?.approval_status || 'pending_review'
              return (
                <li
                  key={item.draft_id}
                  className={cn(
                    'rounded-xl border transition-colors',
                    isActive
                      ? 'border-indigo-200 bg-[var(--accent-soft)]'
                      : 'border-transparent hover:bg-[var(--bg-elevated)]',
                  )}
                >
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDraft(item)
                        if (closeOnSelect) onClose?.()
                      }}
                      className="min-w-0 flex-1 px-3 py-2.5 text-left"
                    >
                      <p
                        className={cn(
                          'truncate text-sm font-medium',
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]',
                        )}
                      >
                        {item.template_title || 'Legal Draft'}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {item.thread_query || item.thread_id}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.5 font-medium',
                            status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800',
                          )}
                        >
                          {status}
                        </span>
                        <span>{new Date(item.updated_at).toLocaleDateString()}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteDraft(item.draft_id)}
                      className="mt-2 mr-2 rounded-md p-1 text-[var(--text-muted)] hover:bg-white hover:text-red-600"
                      aria-label="Remove draft from history"
                      title="Remove from local history"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-[11px] text-[var(--text-muted)]">
          Saved in this browser session. Use “Load approved draft” to fetch an approved JSON draft from the server.
        </div>
      </div>
    )
  }

  return (
    <>
      <aside className="hidden w-72 shrink-0 border-r border-[var(--border-subtle)] md:block lg:w-80">
        {renderBody(false)}
      </aside>

      <div className="fixed inset-0 z-50 flex md:hidden">
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]">
            <span>Draft History</span>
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
