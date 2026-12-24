import React, { useMemo, useState } from 'react';
import { Compass, Check, Sparkles, Search, Target, ArrowRight } from 'lucide-react';
import { useZeyloq } from '../../core/store';
import type { HubId } from '../../core/hubs';
import { getTrackIdForGoal, TRACK_LABELS } from '../../core/careerMap';

interface RoleItem {
  id: string;
  name: string;
  goalLabel: string;
  domain: 'Engineering' | 'Data & AI' | 'Infra & Sec' | 'Product & Design';
  fresher: string;
  mid3y: string;
  skills: string[];
  companies: string[];
  difficulty: 'Moderate' | 'High' | 'Very High';
  fitKey: 'build' | 'data' | 'infra' | 'design';
}

const ROLES: RoleItem[] = [
  { id: 'r1', name: 'Full-Stack Developer', goalLabel: 'Full-Stack / SDE', domain: 'Engineering', fresher: '₹4.5–10 LPA', mid3y: '₹12–24 LPA', skills: ['React', 'Node/Express', 'PostgreSQL', 'REST'], companies: ['Zoho', 'Razorpay', 'Swiggy'], difficulty: 'Moderate', fitKey: 'build' },
  { id: 'r2', name: 'Backend Engineer', goalLabel: 'Backend / Systems', domain: 'Engineering', fresher: '₹6–14 LPA', mid3y: '₹16–32 LPA', skills: ['Java/Go/Node', 'SQL', 'Redis', 'Docker'], companies: ['Flipkart', 'Meesho', 'PhonePe'], difficulty: 'High', fitKey: 'build' },
  { id: 'r3', name: 'Frontend Engineer', goalLabel: 'Frontend / UI', domain: 'Engineering', fresher: '₹4–9 LPA', mid3y: '₹11–22 LPA', skills: ['TypeScript', 'React', 'CSS', 'Perf'], companies: ['BrowserStack', 'CRED', 'Atlassian'], difficulty: 'Moderate', fitKey: 'design' },
  { id: 'r4', name: 'Mobile App Developer', goalLabel: 'Mobile / Flutter', domain: 'Engineering', fresher: '₹4.5–10 LPA', mid3y: '₹12–25 LPA', skills: ['Flutter/Kotlin', 'APIs', 'State'], companies: ['Paytm', 'Dream11', 'Zomato'], difficulty: 'Moderate', fitKey: 'build' },
  { id: 'r5', name: 'Embedded / IoT Eng.', goalLabel: 'Embedded / IoT', domain: 'Engineering', fresher: '₹4–8 LPA', mid3y: '₹10–18 LPA', skills: ['C/C++', 'RTOS', 'SPI/I2C'], companies: ['Qualcomm', 'Bosch', 'KPIT'], difficulty: 'High', fitKey: 'infra' },
  { id: 'r6', name: 'Data Analyst', goalLabel: 'Data Analytics', domain: 'Data & AI', fresher: '₹4–8 LPA', mid3y: '₹9–16 LPA', skills: ['SQL', 'Excel', 'Power BI', 'Python'], companies: ['Deloitte', 'Fractal', 'MuSigma'], difficulty: 'Moderate', fitKey: 'data' },
  { id: 'r7', name: 'Data Engineer', goalLabel: 'Data Engineering', domain: 'Data & AI', fresher: '₹6–12 LPA', mid3y: '₹15–28 LPA', skills: ['SQL', 'PySpark', 'Airflow', 'Cloud'], companies: ['Amazon', 'Uber', 'Target'], difficulty: 'High', fitKey: 'data' },
  { id: 'r8', name: 'ML Engineer', goalLabel: 'AI / ML Engineering', domain: 'Data & AI', fresher: '₹7–16 LPA', mid3y: '₹18–38 LPA', skills: ['Python', 'PyTorch', 'MLOps', 'Math'], companies: ['Google', 'Sarvam AI', 'Krutrim'], difficulty: 'Very High', fitKey: 'data' },
  { id: 'r9', name: 'GenAI / LLM Engineer', goalLabel: 'GenAI / LLM', domain: 'Data & AI', fresher: '₹6–15 LPA', mid3y: '₹18–36 LPA', skills: ['RAG', 'Evals', 'Python', 'APIs'], companies: ['Postman', 'Freshworks', 'Startups'], difficulty: 'High', fitKey: 'data' },
  { id: 'r10', name: 'BI Developer', goalLabel: 'BI & Reporting', domain: 'Data & AI', fresher: '₹4–7.5 LPA', mid3y: '₹9–15 LPA', skills: ['Tableau', 'SQL', 'DAX'], companies: ['TCS', 'EY', 'Accenture'], difficulty: 'Moderate', fitKey: 'data' },
  { id: 'r11', name: 'Cloud Engineer', goalLabel: 'Cloud / DevOps', domain: 'Infra & Sec', fresher: '₹5–10 LPA', mid3y: '₹14–26 LPA', skills: ['AWS/GCP', 'Linux', 'Terraform'], companies: ['Infosys', 'Wipro', 'Nutanix'], difficulty: 'Moderate', fitKey: 'infra' },
  { id: 'r12', name: 'DevOps / SRE', goalLabel: 'DevOps / SRE', domain: 'Infra & Sec', fresher: '₹6–12 LPA', mid3y: '₹15–30 LPA', skills: ['Docker', 'K8s', 'CI/CD', 'Linux'], companies: ['Hotstar', 'Zerodha', 'RedHat'], difficulty: 'High', fitKey: 'infra' },
  { id: 'r13', name: 'SOC / Cyber Analyst', goalLabel: 'Cybersecurity', domain: 'Infra & Sec', fresher: '₹4–9 LPA', mid3y: '₹11–22 LPA', skills: ['Networking', 'SIEM', 'OWASP'], companies: ['Palo Alto', 'QuickHeal', 'KPMG'], difficulty: 'Moderate', fitKey: 'infra' },
  { id: 'r14', name: 'Penetration Tester', goalLabel: 'AppSec / Pentest', domain: 'Infra & Sec', fresher: '₹5–11 LPA', mid3y: '₹14–28 LPA', skills: ['Burp', 'Linux', 'CTF', 'Web Sec'], companies: ['CloudSEK', 'Synack', 'PwC'], difficulty: 'High', fitKey: 'infra' },
  { id: 'r15', name: 'QA Automation Eng.', goalLabel: 'QA Automation', domain: 'Engineering', fresher: '₹4–8 LPA', mid3y: '₹10–18 LPA', skills: ['Playwright', 'Selenium', 'APIs'], companies: ['Cognizant', 'MakeMyTrip', 'Cimpress'], difficulty: 'Moderate', fitKey: 'build' },
  { id: 'r16', name: 'Database Admin (DBA)', goalLabel: 'Database / DBA', domain: 'Infra & Sec', fresher: '₹4–8.5 LPA', mid3y: '₹10–20 LPA', skills: ['PostgreSQL', 'Indexing', 'Backups'], companies: ['Oracle', 'IBM', 'HDFC Tech'], difficulty: 'Moderate', fitKey: 'infra' },
  { id: 'r17', name: 'UI/UX Designer', goalLabel: 'UI/UX Design', domain: 'Product & Design', fresher: '₹4–9 LPA', mid3y: '₹11–22 LPA', skills: ['Figma', 'Research', 'Prototyping'], companies: ['Zomato', 'Ather', 'Lollypop'], difficulty: 'Moderate', fitKey: 'design' },
  { id: 'r18', name: 'Associate Product Mgr', goalLabel: 'Product / APM', domain: 'Product & Design', fresher: '₹7–15 LPA', mid3y: '₹18–34 LPA', skills: ['SQL', 'Metrics', 'PRDs', 'UX'], companies: ['Flipkart', 'Groww', 'Meesho'], difficulty: 'High', fitKey: 'design' },
  { id: 'r19', name: 'Solutions Architect', goalLabel: 'Solutions Architect', domain: 'Infra & Sec', fresher: '₹6–12 LPA', mid3y: '₹18–32 LPA', skills: ['System Design', 'Cloud', 'Sales'], companies: ['AWS', 'Microsoft', 'Snowflake'], difficulty: 'High', fitKey: 'infra' },
  { id: 'r20', name: 'Game / Graphics Dev', goalLabel: 'Game / 3D Dev', domain: 'Product & Design', fresher: '₹4–9 LPA', mid3y: '₹11–24 LPA', skills: ['Unity/C#', 'Three.js', 'Shaders'], companies: ['Ubisoft IN', 'Zynga', 'Nazara'], difficulty: 'High', fitKey: 'design' }
];

const diffBadge = (d: RoleItem['difficulty']) => {
  if (d === 'Very High') return 'border-rose-300/40 bg-rose-400/[0.15] text-rose-200';
  if (d === 'High') return 'border-amber-200/40 bg-amber-300/[0.14] text-amber-200';
  return 'border-emerald-300/40 bg-emerald-400/[0.14] text-emerald-200';
};

interface Props {
  onOpenHub?: (id: HubId) => void;
}

export const AtlasHub: React.FC<Props> = ({ onOpenHub }) => {
  const { state, updateState } = useZeyloq();
  const [domain, setDomain] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [selected, setSelected] = useState<string[]>(['r1', 'r2']);
  const [quizAns, setQuizAns] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROLES.filter((r) => {
      const domainOk = domain === 'All' || r.domain === domain;
      if (!domainOk) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.domain.toLowerCase().includes(q) ||
        r.skills.some((s) => s.toLowerCase().includes(q)) ||
        r.companies.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [domain, query]);

  const toggleCompare = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : [...prev.slice(1), id]
    );
  };

  const compareRoles = ROLES.filter((r) => selected.includes(r.id));
  const quizRec = quizAns ? ROLES.filter((r) => r.fitKey === quizAns).slice(0, 3) : [];
  const activeTrackId = getTrackIdForGoal(state.goal);
  const activeTrackLabel = TRACK_LABELS[activeTrackId];

  return (
    <div className="space-y-6 pb-20">
      {/* Active Target -> Matching Roadmap Bridge Banner */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border-emerald-300/40">
        <div className="space-y-0.5">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
            Selected Career → Matched Roadmap
          </div>
          <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>{state.goal || 'Not selected yet'}</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-300" />
            <span className="text-emerald-200">{activeTrackLabel} Track</span>
          </div>
        </div>
        {onOpenHub && (
          <button
            type="button"
            onClick={() => onOpenHub('roadmaps')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] px-5 py-2.5 text-xs font-extrabold text-[#041824] shadow-[0_8px_22px_rgba(45,212,191,0.35)] hover:brightness-110 transition"
          >
            Open {activeTrackLabel} Roadmap <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Header */}
      <div>
        <p className="font-mono text-xs font-semibold tracking-[0.26em] text-purple-300 uppercase mb-2 flex items-center gap-2">
          <Compass className="h-4 w-4" /> 02 · Role Atlas
        </p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          20 Tech Roles. Honest India Bands.
        </h1>
        <p className="text-sm text-indigo-100/75 mt-1.5 max-w-2xl">
          Search by skill or company, compare up to 3 roles side-by-side, or lock one as your active OS target.
        </p>
      </div>

      {/* Role Fit Quiz */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-purple-300">
          <Sparkles className="h-4 w-4" /> Quick Role Fit Quiz
        </div>
        <p className="text-sm font-medium text-white/90">What excites you most when building tech?</p>
        <div className="flex flex-wrap gap-2">
          {[
            { k: 'build', label: 'Shipping apps & APIs' },
            { k: 'data', label: 'Patterns, SQL & AI models' },
            { k: 'infra', label: 'Cloud, Linux & Security' },
            { k: 'design', label: 'Visual UI, UX & Product' }
          ].map((o) => (
            <button
              key={o.k}
              type="button"
              onClick={() => setQuizAns(o.k)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                quizAns === o.k
                  ? 'border-purple-300/65 bg-purple-400/[0.24] text-white shadow-[0_6px_18px_rgba(192,132,252,0.2)]'
                  : 'border-white/20 bg-white/[0.07] text-white/85 hover:bg-white/[0.14]'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {quizRec.length > 0 && (
          <div className="pt-1 text-xs font-semibold text-emerald-300">
            Best matches: {quizRec.map((r) => r.name).join(' · ')}
          </div>
        )}
      </div>

      {/* Search + Domain Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Engineering', 'Data & AI', 'Infra & Sec', 'Product & Design'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                domain === d
                  ? 'border-purple-300/65 bg-purple-400/[0.22] text-white'
                  : 'border-white/20 bg-white/[0.05] text-indigo-100/80 hover:bg-white/[0.12]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-purple-200/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search role, skill, or company"
            placeholder="Search role, skill or company..."
            className="w-full rounded-full border border-purple-200/25 bg-[#19203a]/[0.72] backdrop-blur-md pl-9 pr-4 py-2 text-xs text-white placeholder:text-indigo-100/45 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-300/20 transition"
          />
        </div>
      </div>

      {/* Role Cards or Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-white">No matching roles found</p>
          <p className="text-xs text-indigo-100/65">Try clearing the search or switching domain to “All”.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDomain('All');
            }}
            className="mt-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((r) => {
            const isSel = selected.includes(r.id);
            const isTarget = state.goal.toLowerCase() === r.goalLabel.toLowerCase();
            const mappedTrackLabel = TRACK_LABELS[getTrackIdForGoal(r.goalLabel)];
            return (
              <div
                key={r.id}
                onClick={() => toggleCompare(r.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCompare(r.id);
                  }
                }}
                className={`glass-panel rounded-2xl p-4 text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                  isSel
                    ? 'border-purple-300/65 shadow-[0_8px_28px_rgba(192,132,252,0.18)]'
                    : isTarget
                    ? 'border-emerald-300/60 shadow-[0_8px_28px_rgba(74,255,138,0.15)]'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-indigo-200/70">
                        {r.domain}
                      </div>
                      <div className="font-bold text-sm sm:text-base text-white mt-0.5">{r.name}</div>
                    </div>
                    {isSel && (
                      <span className="rounded-full bg-purple-400/25 p-1 text-purple-200 shrink-0">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 text-xs font-mono font-bold text-emerald-300">
                    Fresher: {r.fresher}
                  </div>
                  <div className="text-xs font-mono text-indigo-100/70">3-Yr: {r.mid3y}</div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {r.skills.map((s) => (
                      <span key={s} className="rounded-md bg-white/[0.08] border border-white/10 px-2 py-0.5 text-xs font-medium text-white/85">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2.5 text-[11px] font-mono text-sky-200/85">
                    Roadmap: <span className="font-bold text-white">{mappedTrackLabel}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateState('goal', r.goalLabel);
                      if (onOpenHub) {
                        onOpenHub('roadmaps');
                      }
                    }}
                    className={`w-full rounded-xl border py-2 text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 transition ${
                      isTarget
                        ? 'border-emerald-300/60 bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] text-[#041824] hover:brightness-110'
                        : 'border-white/15 bg-[#19203a]/[0.85] text-white/90 hover:border-emerald-300/55 hover:text-white'
                    }`}
                  >
                    <Target className="h-3.5 w-3.5" />
                    {isTarget ? 'Open Roadmap →' : 'Pick & Open Roadmap →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compare Matrix */}
      {compareRoles.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-purple-300 mb-3">
            Compare Matrix ({compareRoles.length}/3)
          </h2>
          <table className="w-full text-left text-xs min-w-[480px]">
            <thead>
              <tr className="border-b border-white/15 text-indigo-100/65">
                <th className="py-2.5 pr-3">Metric</th>
                {compareRoles.map((r) => (
                  <th key={r.id} className="py-2.5 px-3 text-white font-bold">
                    {r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              <tr>
                <td className="py-3 pr-3 text-indigo-100/70">Fresher Band</td>
                {compareRoles.map((r) => (
                  <td key={r.id} className="py-3 px-3 font-mono font-bold text-emerald-300">
                    {r.fresher}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-3 text-indigo-100/70">3-Year Band</td>
                {compareRoles.map((r) => (
                  <td key={r.id} className="py-3 px-3 font-mono text-white">
                    {r.mid3y}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-3 text-indigo-100/70">Hiring Examples</td>
                {compareRoles.map((r) => (
                  <td key={r.id} className="py-3 px-3 text-white/85">
                    {r.companies.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-3 text-indigo-100/70">Entry Bar</td>
                {compareRoles.map((r) => (
                  <td key={r.id} className="py-3 px-3">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${diffBadge(r.difficulty)}`}>
                      {r.difficulty}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AtlasHub;
