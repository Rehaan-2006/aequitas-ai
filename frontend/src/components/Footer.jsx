import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone, Scale } from 'lucide-react'
import { useAuth } from '../lib/auth'

export default function Footer() {
  const { session } = useAuth()

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
                <Scale className="h-4 w-4" />
              </span>
              <span>Aequitas AI</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              About us: Aequitas AI is a multi-agent US case-law research and drafting assistant
              engineered to eliminate legal citation hallucinations through retrieval grounding,
              validity checks, and independent claim verification.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <Link to="/" className="hover:text-[var(--text-primary)]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-[var(--text-primary)]">
                  Pricing
                </Link>
              </li>
              {session ? (
                <>
                  <li>
                    <Link to="/dashboard" className="hover:text-[var(--text-primary)]">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/research" className="hover:text-[var(--text-primary)]">
                      Legal Research
                    </Link>
                  </li>
                  <li>
                    <Link to="/draft" className="hover:text-[var(--text-primary)]">
                      Document Drafting
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="hover:text-[var(--text-primary)]">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-[var(--text-primary)]">
                      Get started
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Contact Us
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[var(--text-secondary)]">
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <a
                  href="mailto:shaikhrehaan2006@gmail.com"
                  className="hover:text-[var(--accent)] hover:underline"
                >
                  shaikhrehaan2006@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <a
                  href="tel:+919398813282"
                  className="hover:text-[var(--accent)] hover:underline"
                >
                  +91 9398813282
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>Hyderabad, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-5 text-[11px] text-[var(--text-muted)] sm:flex-row">
          <span>© {new Date().getFullYear()} Aequitas AI. All rights reserved.</span>
          <span>Built for verified US case-law research & drafting.</span>
        </div>
      </div>
    </footer>
  )
}
