import React, { useState } from 'react';
import {
  X,
  Settings,
  Globe,
  Sparkles,
  Gauge,
  Clock,
  ShieldCheck,
  Download,
  RotateCcw,
  UserCog,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { useZeyloq } from '../core/store';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onEditProfile: () => void;
}

const TIME_OPTIONS: { mins: 30 | 60 | 120 | 180 | 240; label: string }[] = [
  { mins: 30, label: '30m' },
  { mins: 60, label: '1h' },
  { mins: 120, label: '2h' },
  { mins: 180, label: '3h' },
  { mins: 240, label: '4h+' }
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose, onEditProfile }) => {
  const { state, updateState, setDailyMinutes, resetDemo } = useZeyloq();
  const [confirmReset, setConfirmReset] = useState(false);
  const [exported, setExported] = useState(false);

  if (!open) return null;

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zeyloq-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 1800);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Zeyloq Settings"
    >
      <div className="glass-panel w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/20 p-5 md:p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4aff8a]/15 border border-[#4aff8a]/40 text-[#4aff8a]">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight">Central Settings</h2>
              <p className="text-[11px] font-mono text-white/60">ZEYLOQ OS · PREFERENCES & DATA</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-white/15 bg-white/5 p-2 text-white/75 hover:bg-white/15 hover:text-white transition"
            aria-label="Close Settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/5 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{state.name || 'Student Builder'}</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#4aff8a]/40 bg-[#4aff8a]/15 px-2 py-0.5 text-[10px] font-mono font-bold text-[#4aff8a]">
                <ShieldCheck className="h-3 w-3" /> LOCAL MODE
              </span>
            </div>
            <p className="text-xs text-white/65">
              {state.goal} · {state.year} · {state.level}
            </p>
          </div>
          <button
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            <UserCog className="h-3.5 w-3.5" /> Edit Profile
          </button>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#2cf3ff]">
            <Clock className="h-3.5 w-3.5" /> Daily Time Budget (Auto-tunes Today's Mission)
          </label>
          <div className="grid grid-cols-5 gap-2">
            {TIME_OPTIONS.map((opt) => {
              const active = state.dailyMinutes === opt.mins;
              return (
                <button
                  key={opt.mins}
                  onClick={() => setDailyMinutes(opt.mins)}
                  className={`rounded-xl border py-2 text-xs font-mono font-bold transition ${
                    active
                      ? 'border-[#2cf3ff] bg-[#2cf3ff]/20 text-white shadow-[0_0_16px_rgba(44,243,255,0.2)]'
                      : 'border-white/15 bg-black/40 text-white/70 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            onClick={() => updateState('lang', state.lang === 'en' ? 'hi' : 'en')}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/40 p-3.5 text-left hover:bg-white/10 transition"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Globe className="h-4 w-4 text-[#ffd479]" /> Language
            </span>
            <span className="font-mono text-xs font-bold text-[#ffd479]">
              {state.lang === 'en' ? 'ENGLISH' : 'HINDI'}
            </span>
          </button>

          <button
            onClick={() => updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full')}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/40 p-3.5 text-left hover:bg-white/10 transition"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="h-4 w-4 text-[#4aff8a]" /> 3D Engine
            </span>
            <span className="font-mono text-xs font-bold text-[#4aff8a]">
              {state.quality3d.toUpperCase()}
            </span>
          </button>

          <button
            onClick={() => updateState('reducedMotion', !state.reducedMotion)}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/40 p-3.5 text-left hover:bg-white/10 transition"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Gauge className="h-4 w-4 text-[#b16dff]" /> Reduced Motion
            </span>
            <span
              className={`font-mono text-xs font-bold ${
                state.reducedMotion ? 'text-[#b16dff]' : 'text-white/50'
              }`}
            >
              {state.reducedMotion ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => updateState('examMode', !state.examMode)}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/40 p-3.5 text-left hover:bg-white/10 transition"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <BookOpen className="h-4 w-4 text-[#ff6b81]" /> Exam Mode
            </span>
            <span
              className={`font-mono text-xs font-bold ${
                state.examMode ? 'text-[#ff6b81]' : 'text-white/50'
              }`}
            >
              {state.examMode ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        <div className="rounded-2xl border border-white/15 bg-black/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/80">
              Data & Privacy
            </span>
            <span className="text-[11px] font-mono text-white/50">
              XP: {state.xp} · Streak: {state.streak}d
            </span>
          </div>
          <p className="text-xs text-white/65 leading-relaxed">
            Your progress is stored privately inside your browser right now. Export a JSON backup anytime before switching devices.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportData}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4aff8a] px-4 py-2 text-xs font-bold text-black hover:brightness-110 transition"
            >
              {exported ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
              {exported ? 'Backup Downloaded!' : 'Export My Data (JSON)'}
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6b81]/45 bg-[#ff6b81]/10 px-4 py-2 text-xs font-semibold text-[#ff9aa9] hover:bg-[#ff6b81]/20 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Local Data
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <button
                  onClick={() => {
                    resetDemo();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="rounded-full bg-[#ff6b81] px-3.5 py-2 text-xs font-bold text-black hover:brightness-110"
                >
                  Confirm Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="rounded-full border border-white/20 px-3 py-2 text-xs text-white/75 hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
