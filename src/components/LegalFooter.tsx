import React, { useEffect, useState } from 'react';
import { ShieldCheck, FileText, AlertCircle, X, Github, Linkedin } from 'lucide-react';

type LegalTab = 'privacy' | 'terms' | 'disclaimer' | null;

const LEGAL_COPY: Record<Exclude<LegalTab, null>, { title: string; updated: string; sections: { heading: string; body: string }[] }> = {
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
      <footer className="no-print mt-12 pb-24 md:pb-8">
        <div className="glass-panel rounded-2xl px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/75">
          <div className="text-center sm:text-left space-y-1">
            <div className="font-mono font-bold tracking-wider text-white">
              ZEY<span className="bg-gradient-to-r from-[#4ade80] to-[#38bdf8] bg-clip-text text-transparent">LOQ</span>
              <span className="text-white/50 font-normal"> · Interactive 3D Career OS</span>
            </div>
            <p className="text-white/60">
              Founded by Shaury Srivastava · B.Tech CSE, AKTU Lucknow
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setOpenTab('privacy')}
              className="inline-flex items-center gap-1 text-white/70 hover:text-emerald-300 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Privacy
            </button>
            <button
              type="button"
              onClick={() => setOpenTab('terms')}
              className="inline-flex items-center gap-1 text-white/70 hover:text-sky-300 transition"
            >
              <FileText className="h-3.5 w-3.5" /> Terms
            </button>
            <button
              type="button"
              onClick={() => setOpenTab('disclaimer')}
              className="inline-flex items-center gap-1 text-white/70 hover:text-amber-200 transition"
            >
              <AlertCircle className="h-3.5 w-3.5" /> Disclaimer
            </button>
            <span className="hidden sm:inline text-white/20">|</span>
            <a
              href="https://www.linkedin.com/in/shaury-srivastava-808583415/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Shaury Srivastava on LinkedIn"
              className="text-white/65 hover:text-white transition"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/shauryprime"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Shaury Srivastava on GitHub"
              className="text-white/65 hover:text-white transition"
            >
              <Github className="h-4 w-4" />
            </a>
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
                  <p className="text-xs text-white/78 leading-relaxed">{s.body}</p>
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
