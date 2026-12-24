import React, { useEffect, useState } from 'react';
import { ShieldCheck, FileText, AlertCircle, X, Github, Linkedin, Mail } from 'lucide-react';

type LegalTab = 'privacy' | 'terms' | 'disclaimer' | null;

const LEGAL_COPY: Record<
  Exclude<LegalTab, null>,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Data Stored Locally',
        body: 'Your roadmap progress, solved DSA patterns, resume drafts, notes, and Kanban items are saved directly in your browser using localStorage so you can use ZEYLOQ even without signing in.'
      },
      {
        heading: '2. Optional Account & Cloud Sync',
        body: 'If you choose to sign in, ZEYLOQ uses Supabase authentication and encrypted storage solely to sync your career progress across your devices. We do not sell, rent, or trade student data.'
      },
      {
        heading: '3. AI Chat Assistant',
        body: 'Messages sent in the Zeyloq AI helper are routed through a server-side proxy to generate responses. Avoid sharing passwords, bank details, government IDs, or private credentials in chat.'
      },
      {
        heading: '4. Your Control & Contact',
        body: 'You can export your JSON data or reset local progress anytime from the Identity Hub. For privacy or deletion requests, contact shaurysrivastava78@gmail.com.'
      }
    ]
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Educational Purpose',
        body: 'ZEYLOQ is an educational Career OS built to help students organize learning roadmaps, DSA practice, project building, resume drafting, and job tracking.'
      },
      {
        heading: '2. External Links & Opportunities',
        body: 'Curated YouTube tutorials, official documentation, and external job links belong to their respective creators and employers. Please verify deadlines, eligibility, and terms directly on the destination site.'
      },
      {
        heading: '3. Acceptable Use',
        body: 'Use ZEYLOQ respectfully. Automated scraping, abusing API endpoints, attempting unauthorized admin access, or submitting harmful content is strictly prohibited.'
      },
      {
        heading: '4. Updates',
        body: 'Features and terms may evolve as ZEYLOQ improves. Continued use of the platform indicates acceptance of the current version.'
      }
    ]
  },
  disclaimer: {
    title: 'Disclaimer',
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. No Placement Guarantees',
        body: 'ZEYLOQ provides structured prep tools and practice trackers. Completing roadmaps, streaks, or checklists does not guarantee interviews, internships, or job offers.'
      },
      {
        heading: '2. Salary & Estimate Figures',
        body: 'India compensation bands in Atlas and monthly in-hand estimates in Identity are approximate educational ranges and vary by company, location, role, and tax regime.'
      },
      {
        heading: '3. AI Assistance',
        body: 'AI-generated guidance may occasionally contain inaccuracies. Always double-check code, eligibility rules, and important career decisions independently.'
      }
    ]
  }
};

export const LegalFooter: React.FC = () => {
  const [openTab, setOpenTab] = useState<LegalTab>(null);

  useEffect(() => {
    if (!openTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenTab(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTab]);

  const activeCopy = openTab ? LEGAL_COPY[openTab] : null;

  return (
    <>
      <footer className="no-print mt-20 pb-24 md:pb-10 px-3">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/[0.22] to-transparent mb-10" />

        {/* Centered Portrait Glass Card — crystal clear over bright 3D particles */}
        <div className="mx-auto w-full max-w-sm rounded-3xl border border-white/[0.18] bg-[#04161e]/[0.68] backdrop-blur-lg px-6 py-8 flex flex-col items-center text-center gap-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.18)]">
          {/* Centered ZEYLOQ Logo */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/[0.5] bg-gradient-to-br from-emerald-400/[0.26] via-cyan-400/[0.18] to-sky-500/[0.22] shadow-[0_12px_30px_-10px_rgba(45,212,191,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]">
              <span className="font-mono text-2xl font-black bg-gradient-to-br from-white via-emerald-200 to-sky-200 bg-clip-text text-transparent">
                Z
              </span>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-xl font-black tracking-[0.26em] text-white pl-[0.26em]">
                ZEY
                <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
                  LOQ
                </span>
              </div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-100/80">
                Interactive 3D Career OS
              </p>
            </div>
          </div>

          <div className="h-px w-20 bg-white/[0.18]" />

          {/* Portrait Stacked Legal & Contact Links */}
          <nav aria-label="Footer legal links" className="w-full flex flex-col items-center gap-2.5 text-sm">
            <button
              type="button"
              onClick={() => setOpenTab('privacy')}
              className="w-full max-w-[240px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-2 font-semibold text-white hover:border-emerald-300/[0.5] hover:bg-emerald-400/[0.16] hover:text-emerald-200 transition"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setOpenTab('terms')}
              className="w-full max-w-[240px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-2 font-semibold text-white hover:border-sky-300/[0.5] hover:bg-sky-400/[0.16] hover:text-sky-200 transition"
            >
              <FileText className="h-4 w-4 text-sky-300 shrink-0" />
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setOpenTab('disclaimer')}
              className="w-full max-w-[240px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-2 font-semibold text-white hover:border-amber-300/[0.5] hover:bg-amber-400/[0.16] hover:text-amber-200 transition"
            >
              <AlertCircle className="h-4 w-4 text-amber-200 shrink-0" />
              Disclaimer
            </button>
            <a
              href="mailto:shaurysrivastava78@gmail.com"
              className="mt-1 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-slate-100 hover:text-emerald-200 break-all transition"
            >
              <Mail className="h-4 w-4 text-emerald-200/80 shrink-0" />
              shaurysrivastava78@gmail.com
            </a>
          </nav>

          {/* Compact Social Icons */}
          <div className="flex items-center justify-center gap-3">
            <a
              href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.22] bg-white/[0.08] text-white hover:border-sky-300/[0.6] hover:bg-sky-400/[0.2] transition"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/shauryprime"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.22] bg-white/[0.08] text-white hover:border-emerald-300/[0.6] hover:bg-emerald-400/[0.2] transition"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>

          {/* Copyright & Founder — wrapped cleanly so it never clips on mobile */}
          <div className="space-y-1 pt-2 border-t border-white/[0.12] w-full text-xs text-slate-200 leading-relaxed">
            <p className="font-mono font-semibold text-white">Shaury Srivastava</p>
            <p className="font-mono text-[11px] text-slate-300">B.Tech CSE · AKTU Lucknow</p>
            <p className="text-[11px] text-slate-400 pt-1">© 2026 ZEYLOQ. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {activeCopy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04101a]/75 backdrop-blur-md p-4"
          onClick={() => setOpenTab(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg max-h-[82vh] overflow-y-auto rounded-2xl p-6 space-y-5 border-cyan-300/35"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="legal-modal-title" className="text-xl font-bold text-white">
                  {activeCopy.title}
                </h2>
                <p className="text-xs font-mono text-white/55 mt-0.5">{activeCopy.updated}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenTab(null)}
                aria-label="Close legal dialog"
                className="rounded-full p-1.5 text-white/65 hover:text-white hover:bg-white/10 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
              {(
                [
                  { id: 'privacy', label: 'Privacy Policy' },
                  { id: 'terms', label: 'Terms of Service' },
                  { id: 'disclaimer', label: 'Disclaimer' }
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOpenTab(t.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    openTab === t.id
                      ? 'border-cyan-300/60 bg-cyan-400/[0.2] text-white'
                      : 'border-white/15 bg-white/[0.04] text-white/70 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {activeCopy.sections.map((s) => (
                <div key={s.heading} className="space-y-1">
                  <h3 className="text-sm font-semibold text-white">{s.heading}</h3>
                  <p className="text-xs text-slate-200 leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setOpenTab(null)}
                className="rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-5 py-1.5 text-xs font-bold text-[#041824] hover:brightness-110 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LegalFooter;
