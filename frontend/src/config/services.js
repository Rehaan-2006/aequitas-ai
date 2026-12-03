export const SERVICES = [
  {
    id: 'research',
    title: 'Legal Research',
    description:
      'Ask US case-law questions through a multi-stage verification pipeline: query analysis, hybrid retrieval, cross-encoder reranking, validity checks, grounded IRAC reasoning, and independent citation verification.',
    to: '/research',
    status: 'active',
    badge: 'Available',
  },
  {
    id: 'draft',
    title: 'Document Drafting',
    description:
      'Generate template-constrained legal documents (motions, demand letters, memoranda) section-by-section from verified research, re-verified and gated behind explicit human approval before export.',
    to: '/draft',
    status: 'active',
    badge: 'Available',
  },
  {
    id: 'audit',
    title: 'Citation Audit',
    description:
      'Upload PDF, DOCX, or TXT legal documents to extract and independently verify every cited authority against the case-law corpus.',
    to: null,
    status: 'coming_soon',
    badge: 'Coming soon',
  },
  {
    id: 'export-docs',
    title: 'PDF & DOCX Rendering',
    description:
      'One-click formatted court-ready Word and PDF exports for approved drafts alongside structured JSON output.',
    to: null,
    status: 'coming_soon',
    badge: 'Coming soon',
  },
]
