import React, { useState } from 'react';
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

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding({ name, goal, level, year, dailyMinutes });
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <form
        onSubmit={handleSave}
        className="glass-panel w-full max-w-lg rounded-3xl border border-white/20 p-6 space-y-5 shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#4aff8a] uppercase flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Quick Setup · Optional
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">Personalize Today’s Mission</h2>
            <p className="text-xs text-white/60 mt-1">
              Takes 20 seconds. Skip anytime — you can update this later.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip setup"
            className="rounded-full border border-white/10 p-1.5 text-white/50 hover:text-white hover:border-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="text-xs text-white/70 space-y-1 sm:col-span-2">
            <span>Your Name (optional)</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shaury"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#4aff8a]/60"
            />
          </label>

          <label className="text-xs text-white/70 space-y-1">
            <span>Target Track / Goal</span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#4aff8a]/60"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>

          <label className="text-xs text-white/70 space-y-1">
            <span>Current Year</span>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#4aff8a]/60"
            >
              {['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Fresher'].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-white/70 block">Current Level</span>
          <div className="grid grid-cols-3 gap-2">
            {(['Beginner', 'Intermediate', 'Placement Ready'] as CareerLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`rounded-xl border px-2 py-2 text-[11px] font-medium transition ${
                  level === lvl
                    ? 'border-[#4aff8a]/60 bg-[#4aff8a]/15 text-[#4aff8a]'
                    : 'border-white/10 bg-black/30 text-white/65 hover:border-white/25'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-white/70 block">Daily Available Time</span>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDailyMinutes(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition ${
                  dailyMinutes === opt.value
                    ? 'border-[#2cf3ff]/60 bg-[#2cf3ff]/15 text-[#2cf3ff]'
                    : 'border-white/10 bg-black/30 text-white/65 hover:border-white/25'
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
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/65 hover:text-white hover:border-white/30"
          >
            Skip for now
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full border border-[#4aff8a]/60 bg-[#4aff8a]/20 px-5 py-2.5 text-xs font-mono tracking-wider text-[#4aff8a] uppercase hover:bg-[#4aff8a]/30 transition"
          >
            Build My Plan <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default OnboardingModal;
