import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { useZeyloq, type CareerLevel } from '../core/store';

interface Props {
  open: boolean;
  onClose: () => void;
}

const GOALS = [
  'Software Engineering',
  'Full-Stack / SDE',
  'AI / ML',
  'Cybersecurity',
  'Data',
  'Cloud / DevOps',
  'Competitive Programming',
  'General Placement'
];

const TIME_OPTIONS: { value: 30 | 60 | 120 | 180 | 240; label: string }[] = [
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hour' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
  { value: 240, label: '4+ hours' }
];

export const OnboardingModal: React.FC<Props> = ({ open, onClose }) => {
  const { state, completeOnboarding } = useZeyloq();
  const [name, setName] = useState(state.name);
  const [goal, setGoal] = useState(state.goal);
  const [level, setLevel] = useState<CareerLevel>(state.level);
  const [year, setYear] = useState(state.year);
  const [dailyMinutes, setDailyMinutes] = useState<30 | 60 | 120 | 180 | 240>(state.dailyMinutes);

  // Always sync form fields from live state whenever modal opens
  useEffect(() => {
    if (!open) return;
    setName(state.name);
    setGoal(state.goal);
    setLevel(state.level);
    setYear(state.year);
    setDailyMinutes(state.dailyMinutes);
  }, [open, state.name, state.goal, state.level, state.year, state.dailyMinutes]);

  if (!open || typeof document === 'undefined') return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding({ name, goal, level, year, dailyMinutes });
    onClose();
  };

  return createPortal(
    <div className="no-print fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-3xl border border-[#7dd3fc]/25 bg-[#091622]/[0.96] backdrop-blur-2xl p-6 space-y-5 shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#6ee7b7] uppercase flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Quick Setup · Optional
            </p>
            <h2 className="mt-1 text-2xl font-black text-white">Personalize Today’s Mission</h2>
            <p className="text-xs text-white/65 mt-1">
              Takes 20 seconds. Update anytime — auto-saved to your account.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup"
            className="rounded-full border border-white/15 bg-white/5 p-1.5 text-white/65 hover:text-white hover:bg-white/10 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="text-xs text-white/75 space-y-1 sm:col-span-2">
            <span>Your Name (optional)</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shaury"
              className="w-full rounded-xl border border-white/15 bg-[#06111a] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#6ee7b7]/60"
            />
          </label>

          <label className="text-xs text-white/75 space-y-1">
            <span>Target Track / Goal</span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#06111a] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6ee7b7]/60"
            >
              {GOALS.map((g) => (
                <option key={g} value={g} className="bg-[#091622]">
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-white/75 space-y-1">
            <span>Current Year</span>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#06111a] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6ee7b7]/60"
            >
              {['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Fresher'].map((y) => (
                <option key={y} value={y} className="bg-[#091622]">
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-white/75 block">Current Level</span>
          <div className="grid grid-cols-3 gap-2">
            {(['Beginner', 'Intermediate', 'Placement Ready'] as CareerLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${
                  level === lvl
                    ? 'border-[#6ee7b7]/60 bg-[#6ee7b7]/[0.18] text-[#a7f3d0]'
                    : 'border-white/15 bg-white/[0.04] text-white/70 hover:bg-white/[0.08]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-white/75 block">Daily Available Time</span>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDailyMinutes(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                  dailyMinutes === opt.value
                    ? 'border-[#7dd3fc]/60 bg-[#7dd3fc]/[0.18] text-[#bae6fd]'
                    : 'border-white/15 bg-white/[0.04] text-white/70 hover:bg-white/[0.08]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            Skip for now
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-5 py-2.5 text-xs font-black tracking-wide text-[#04141d] uppercase shadow-[0_8px_24px_rgba(45,212,191,0.3)] hover:brightness-110 transition"
          >
            Save &amp; Build Plan <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default OnboardingModal;
