import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Download,
  FileText,
  FolderDown,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react'
import DraftSidebar from '../components/DraftSidebar'
import { Alert, useToast } from '../components/Toast'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useWorkspace } from '../lib/workspace'
import { cn } from '../lib/utils'

function getDraftsStorageKey(userId) {
  return `aequitas.drafts.${userId || 'anon'}`
}

function readStoredDrafts(userId) {
  try {
    const raw = localStorage.getItem(getDraftsStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeStoredDrafts(userId, items) {
  try {
    localStorage.setItem(getDraftsStorageKey(userId), JSON.stringify(items))
  } catch {
    // Ignore storage quota errors
  }
}

export default function DraftPage() {
  const { user, accessToken } = useAuth()
  const { selectedModel, getModelLabel, activeThreadId, setActiveThreadId } = useWorkspace()
  const toast = useToast()

  const [threads, setThreads] = useState([])
  const [threadsLoading, setThreadsLoading] = useState(false)
  const [templates, setTemplates] = useState([])
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [templateId, setTemplateId] = useState('')

  const [draftHistory, setDraftHistory] = useState(() => readStoredDrafts(user?.id))
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [draft, setDraft] = useState(null)
  const [draftId, setDraftId] = useState(null)
  const [modelUsed, setModelUsed] = useState(null)
  const [exportContent, setExportContent] = useState(null)

  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setDraftHistory(readStoredDrafts(user?.id))
  }, [user?.id])

  useEffect(() => {
    if (!accessToken) return
    setTemplatesLoading(true)
    api
      .listTemplates(accessToken)
      .then(setTemplates)
      .catch((err) => setError(err.message))
      .finally(() => setTemplatesLoading(false))

    setThreadsLoading(true)
    api
      .listThreads(accessToken)
      .then(setThreads)
      .catch((err) => setError(err.message))
      .finally(() => setThreadsLoading(false))
  }, [accessToken])

  function upsertDraftHistory(entry) {
    setDraftHistory((prev) => {
      const next = [entry, ...prev.filter((item) => item.draft_id !== entry.draft_id)]
      writeStoredDrafts(user?.id, next)
      return next
    })
  }

  function handleThreadChange(nextThreadId) {
    setActiveThreadId(nextThreadId || null)
    setDraft(null)
    setDraftId(null)
    setModelUsed(null)
    setExportContent(null)
    setError(null)
  }

  function handleSelectHistoryDraft(item) {
    setActiveThreadId(item.thread_id || null)
    setTemplateId(item.template_id || '')
    setDraft(item.draft || null)
    setDraftId(item.draft_id || null)
    setModelUsed(item.model_used || null)
    setExportContent(item.export_content || null)
    setError(null)
  }

  function handleNewDraft() {
    setDraft(null)
    setDraftId(null)
    setModelUsed(null)
    setExportContent(null)
    setError(null)
  }

  function handleDeleteHistoryDraft(id) {
    setDraftHistory((prev) => {
      const next = prev.filter((item) => item.draft_id !== id)
      writeStoredDrafts(user?.id, next)
      return next
    })
    if (draftId === id) {
      handleNewDraft()
    }
  }

  async function handleDraft() {
    if (!activeThreadId || !templateId) return
    setError(null)
    setLoading(true)
    try {
      const response = await api.createDraft(
        accessToken,
        activeThreadId,
        templateId,
        selectedModel || null,
      )
      setDraft(response.draft)
      setDraftId(response.draft_id)
      setModelUsed(response.model_used || null)
      setExportContent(null)

      const threadObj = threads.find((t) => t.id === activeThreadId)
      const templateObj = templates.find((t) => t.id === templateId)
      upsertDraftHistory({
        draft_id: response.draft_id,
        thread_id: activeThreadId,
        thread_query: threadObj?.query || '',
        template_id: templateId,
        template_title: templateObj?.title || 'Legal Draft',
        draft: response.draft,
        model_used: response.model_used || null,
        export_content: null,
        updated_at: new Date().toISOString(),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleApprove() {
    setError(null)
    setActionLoading(true)
    try {
      await api.approveDraft(accessToken, draftId)
      const updated = { ...draft, approval_status: 'approved' }
      setDraft(updated)
      const existing = draftHistory.find((d) => d.draft_id === draftId)
      if (existing) {
        upsertDraftHistory({ ...existing, draft: updated, updated_at: new Date().toISOString() })
      }
      toast.success('Draft approved for export.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleReject() {
    setError(null)
    setActionLoading(true)
    try {
      await api.rejectDraft(accessToken, draftId)
      const updated = { ...draft, approval_status: 'rejected' }
      setDraft(updated)
      const existing = draftHistory.find((d) => d.draft_id === draftId)
      if (existing) {
        upsertDraftHistory({ ...existing, draft: updated, updated_at: new Date().toISOString() })
      }
      toast.info('Draft marked as rejected.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleExport() {
    setError(null)
    setActionLoading(true)
    try {
      const response = await api.exportThread(accessToken, activeThreadId)
      setExportContent(response.content)
      const existing = draftHistory.find((d) => d.draft_id === draftId)
      if (existing) {
        upsertDraftHistory({
          ...existing,
          export_content: response.content,
          updated_at: new Date().toISOString(),
        })
      }
      toast.success('Approved draft exported.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleLoadServerApproved() {
    if (!activeThreadId) return
    setError(null)
    setActionLoading(true)
    try {
      const response = await api.exportThread(accessToken, activeThreadId)
      const serverContent = response.content || {}
      const reconstructedDraft = {
        content_json: serverContent.content_json || serverContent,
        verification_status: serverContent.verification_status || 'verified',
        approval_status: 'approved',
        failure_reason: serverContent.failure_reason || null,
      }
      setDraft(reconstructedDraft)
      setDraftId(response.id)
      setExportContent(serverContent)

      const threadObj = threads.find((t) => t.id === activeThreadId)
      upsertDraftHistory({
        draft_id: response.id,
        thread_id: activeThreadId,
        thread_query: threadObj?.query || '',
        template_id: templateId || '',
        template_title: 'Approved Draft (Server)',
        draft: reconstructedDraft,
        model_used: null,
        export_content: serverContent,
        updated_at: new Date().toISOString(),
      })
      toast.success('Loaded approved draft from server.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const currentModelLabel = getModelLabel(selectedModel) || 'Server default'

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
      <DraftSidebar
        drafts={draftHistory}
        activeDraftId={draftId}
        onSelectDraft={handleSelectHistoryDraft}
        onNewDraft={handleNewDraft}
        onDeleteDraft={handleDeleteHistoryDraft}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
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
              <span>
                {sidebarOpen ? 'Hide drafts' : `Past drafts (${draftHistory.length})`}
              </span>
            </button>
            <h1 className="text-sm font-semibold text-[var(--text-primary)]">
              Document Drafting
            </h1>
          </div>
          <span className="truncate text-xs text-[var(--text-muted)]">
            Model: <strong className="text-[var(--text-secondary)]">{currentModelLabel}</strong>
          </span>
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Template-Constrained Drafting
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Draft structured legal documents from a completed research thread, re-verify
              citations, and approve before exporting JSON.
            </p>
          </div>

          {error && (
            <Alert variant="error" title="Drafting error" className="mt-5">
              {error}
            </Alert>
          )}

          {/* Controls */}
          <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Source Research Thread {threadsLoading && '(loading...)'}
                </label>
                <select
                  value={activeThreadId || ''}
                  onChange={(e) => handleThreadChange(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
                >
                  <option value="">Select a research thread...</option>
                  {threads.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.query.length > 75 ? `${t.query.slice(0, 75)}...` : t.query} (
                      {new Date(t.created_at).toLocaleDateString()})
                    </option>
                  ))}
                </select>
                {!threadsLoading && threads.length === 0 && (
                  <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                    No threads found.{' '}
                    <Link
                      to="/research"
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      Run a research query first
                    </Link>
                    .
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Document Template {templatesLoading && '(loading...)'}
                </label>
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
                >
                  <option value="">Select a template...</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <p className="text-xs text-[var(--text-muted)]">
                {activeThreadId
                  ? 'Ready to draft sections from the selected thread.'
                  : 'Select a research thread and template to enable drafting.'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadServerApproved}
                  disabled={!activeThreadId || actionLoading || loading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:opacity-50"
                  title="Fetch the latest approved draft for this thread from /api/threads/{id}/export"
                >
                  <FolderDown className="h-4 w-4" />
                  <span>Load approved draft</span>
                </button>
                <button
                  type="button"
                  onClick={handleDraft}
                  disabled={!activeThreadId || !templateId || loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-foreground)] shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Drafting...' : 'Generate draft'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Draft Preview + Action Gate */}
          {draft && (
            <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-1 font-medium',
                      draft.verification_status === 'verified'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-red-50 text-red-700 ring-1 ring-red-200',
                    )}
                  >
                    Verification: {draft.verification_status}
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-1 font-medium',
                      draft.approval_status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : draft.approval_status === 'rejected'
                          ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
                    )}
                  >
                    Approval: {draft.approval_status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={actionLoading || draft.approval_status === 'approved'}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={actionLoading || draft.approval_status === 'rejected'}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExport}
                    disabled={actionLoading || draft.approval_status !== 'approved'}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export</span>
                  </button>
                </div>
              </div>

              {draft.failure_reason && (
                <Alert variant="error" title="Verification failure" className="mt-4">
                  {draft.failure_reason}
                </Alert>
              )}

              <div className="mt-5 space-y-4">
                {Object.entries(draft.content_json || {}).map(([section, text]) => (
                  <div
                    key={section}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {section}
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                      {text}
                    </p>
                  </div>
                ))}
              </div>

              {exportContent && (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Exported Structured JSON
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-[var(--text-primary)]">
                    {JSON.stringify(exportContent, null, 2)}
                  </pre>
                </div>
              )}

              {modelUsed && (
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  Answered with {getModelLabel(modelUsed) || modelUsed}
                </p>
              )}
            </div>
          )}

          <p className="mt-8 text-center text-[11px] text-[var(--text-muted)]">
            AI can make mistakes. Always review drafted language and verify citations independently before relying on or filing any document.
          </p>
        </div>
      </div>
    </div>
  )
}
