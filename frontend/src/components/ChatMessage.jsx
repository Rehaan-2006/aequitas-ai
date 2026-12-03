import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, FileText, Scale, ShieldAlert } from 'lucide-react'
import { cn } from '../lib/utils'

const OUTCOME_LABELS = {
  answered: 'Answered',
  abstain: 'Abstained',
  rejected_at_sanitization: 'Rejected (sanitization)',
  no_retrieval_results: 'No results found',
}

export default function ChatMessage({ query, result, modelLabel, threadId }) {
  if (!result && !query) return null

  return (
    <div className="space-y-5">
      {query && (
        <div className="flex justify-end">
          <div className="max-w-2xl rounded-2xl rounded-br-sm bg-[var(--accent)] px-4 py-3 text-sm leading-relaxed text-[var(--accent-foreground)] shadow-xs">
            {query}
          </div>
        </div>
      )}

      {result && (
        <div className="flex items-start gap-3">
          <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-[var(--accent-soft)] text-[var(--accent)] sm:flex">
            <Scale className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Outcome: {OUTCOME_LABELS[result.outcome] || result.outcome}
                </span>
                {result.outcome === 'answered' && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      result.citations_verified
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
                    )}
                  >
                    {result.citations_verified ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        citations verified
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" />
                        citations NOT verified
                      </>
                    )}
                  </span>
                )}
              </div>

              {threadId && result.outcome === 'answered' && (
                <Link
                  to="/draft"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-indigo-100"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Draft from thread</span>
                </Link>
              )}
            </div>

            {result.rejection_reason && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  <strong>Reason:</strong> {result.rejection_reason}
                </p>
              </div>
            )}

            {result.message && (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Message:</strong> {result.message}
              </p>
            )}

            {result.abstain_reason && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <strong>Abstain reason:</strong> {result.abstain_reason}
              </div>
            )}

            {result.outcome === 'answered' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {result.issue && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Issue
                    </h4>
                    <p className="mt-1 text-[var(--text-primary)]">{result.issue}</p>
                  </div>
                )}
                {result.rule && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Rule
                    </h4>
                    <p className="mt-1 text-[var(--text-primary)]">{result.rule}</p>
                  </div>
                )}
                {result.application && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Application
                    </h4>
                    <p className="mt-1 text-[var(--text-primary)]">{result.application}</p>
                  </div>
                )}
                {result.conclusion && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Conclusion
                    </h4>
                    <p className="mt-1 text-[var(--text-primary)]">{result.conclusion}</p>
                  </div>
                )}

                {result.citations?.length > 0 && (
                  <div className="border-t border-[var(--border-subtle)] pt-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Citations
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {result.citations.map((c) => (
                        <li
                          key={c.marker}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        >
                          <span className="font-semibold text-[var(--accent)]">[{c.marker}]</span>{' '}
                          <span className="font-medium">{c.case_name}</span> —{' '}
                          <span className="text-[var(--text-secondary)]">{c.citation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {result.trace?.length > 0 && (
              <details className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5">
                <summary className="cursor-pointer text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  Pipeline trace ({result.trace.length} stages)
                </summary>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-[var(--text-secondary)]">
                  {JSON.stringify(result.trace, null, 2)}
                </pre>
              </details>
            )}

            {modelLabel && (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                Answered with {modelLabel}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
