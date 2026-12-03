import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { BackgroundBeams } from '../components/ui/background-beams'
import { BentoGrid, BentoGridItem } from '../components/ui/bento-grid'
import { HoverBorderGradient } from '../components/ui/hover-border-gradient'
import { TextGenerateEffect } from '../components/ui/text-generate-effect'
import Footer from '../components/Footer'
import { useAuth } from '../lib/auth'

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Sanitization & Query Analysis',
    detail:
      'Filters PII, injection attempts, and off-topic queries, then classifies questions as factual, false-premise, or exploratory.',
  },
  {
    step: '02',
    title: 'Hybrid Retrieval',
    detail:
      'Combines dense pgvector embeddings and Postgres full-text search with citation-graph boosting and jurisdiction/date filters.',
  },
  {
    step: '03',
    title: 'Cross-Encoder Reranking',
    detail:
      'Narrows wide retrieval candidates down to the highest-signal case-law passages before reasoning begins.',
  },
  {
    step: '04',
    title: 'Validity & Citator Check',
    detail:
      'Screens out overruled precedent against case validity flags before the reasoning agent ever sees a source.',
  },
  {
    step: '05',
    title: 'Grounded IRAC Reasoning',
    detail:
      'Produces structured Issue, Rule, Application, and Conclusion analysis with deterministic [N] markers tied to real chunks.',
  },
  {
    step: '06',
    title: 'Independent Citation Verification',
    detail:
      'Verifies claim support and polarity against source text—explicitly abstaining rather than guessing when support is missing.',
  },
]

export default function LandingPage() {
  const { session } = useAuth()
  const primaryHref = session ? '/dashboard' : '/signup'

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-b from-white via-indigo-50/40 to-[var(--bg-primary)] py-20 sm:py-28">
        <BackgroundBeams className="opacity-70" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-medium text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Multi-Stage Legal Anti-Hallucination Pipeline</span>
          </div>

          <TextGenerateEffect
            words="US Case-Law Research You Can Actually Cite."
            className="mx-auto mt-6 max-w-3xl text-4xl tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
          />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Instead of letting one LLM answer from memory, Aequitas AI runs every query through
            query analysis, hybrid retrieval, reranking, validity checking, grounded IRAC reasoning,
            and independent citation verification—explicitly abstaining when a claim cannot be confirmed.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to={primaryHref}>
              <HoverBorderGradient as="span">
                <span>{session ? 'Open Dashboard' : 'Get started'}</span>
                <ArrowRight className="h-4 w-4" />
              </HoverBorderGradient>
            </Link>
            <Link
              to="/pricing"
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-xs transition-colors hover:bg-[var(--bg-elevated)]"
            >
              View pricing
            </Link>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-5 text-left shadow-sm backdrop-blur-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Unaided LLMs
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">58–88%</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Citation hallucination rate (Dahl et al., 2024)
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Commercial Tools
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">17–33%</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Residual hallucination rate (Magesh et al., 2025)
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
                Aequitas AI
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--accent)]">Verified or Abstain</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Every claim traced to source chunks and polarity-checked
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Built for Verifiable Legal Work
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            Every output is grounded in retrieved opinions, inspected by a dedicated verifier, and gated behind human review.
          </p>
        </div>

        <BentoGrid>
          <BentoGridItem
            className="md:col-span-2"
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="Verified IRAC Legal Research"
            description="Submit questions with optional jurisdiction and date filters. Receive Issue, Rule, Application, and Conclusion analysis with clickable citation markers, full pipeline trace inspection, and explicit abstention when authorities are insufficient."
            header={
              <div className="flex h-28 items-center justify-between rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-sky-50 to-white px-5">
                <div className="space-y-1">
                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                    Citations Verified
                  </span>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Deterministic [N] markers mapped to real case_chunks rows
                  </p>
                </div>
                <Scale className="hidden h-10 w-10 text-indigo-300 sm:block" />
              </div>
            }
          />
          <BentoGridItem
            icon={<FileText className="h-5 w-5" />}
            title="Template-Constrained Drafting"
            description="Draft motions, demand letters, and memoranda section-by-section from verified research, re-verified by the Citation Verifier and locked behind an approval Action Gate before export."
            header={
              <div className="flex h-28 items-center justify-center rounded-xl border border-slate-200 bg-[var(--bg-elevated)] px-4">
                <span className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-[var(--accent)] shadow-xs">
                  Pending Review → Approve → Export
                </span>
              </div>
            }
          />
          <BentoGridItem
            icon={<Layers className="h-5 w-5" />}
            title="Full Stage Traceability"
            description="Inspect the exact output of sanitization, query classification, retrieval, reranking, validity checks, reasoning, and verification for every thread."
          />
          <BentoGridItem
            className="md:col-span-2"
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Citation Audit for Uploaded Documents (Coming Soon)"
            description="Upload PDF, DOCX, or TXT briefs to extract every referenced authority and run the same Citation Verifier infrastructure across your own drafts."
          />
        </BentoGrid>
      </section>

      {/* How it works */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              How the 6-Stage Pipeline Works
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
              Each stage addresses a documented cause of legal hallucination before an answer reaches you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5"
              >
                <span className="text-xs font-semibold tracking-wider text-[var(--accent)]">
                  STAGE {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
