import React, { useState } from 'react';
import { createPortal } from 'react-dom';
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

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[999] flex items-center justify-center bg-[#04101a]/82 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Zeyloq Settings"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-600/70 bg-[#0b1824] text-white shadow-2xl">
        {/* Crisp Executive Light Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-300 bg-[#f1f7fb] px-6 py-4 text-[#0f354b]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f354b] text-white">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                Settings
              </h2>
              <p className="text-xs font-semibold text-slate-600">
                Preferences, Language, Display &amp; Data
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white p-2.5 text-[#0f354b] hover:bg-slate-100 transition"
            aria-label="Close Settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Student Profile Summary */}
          <div className="rounded-2xl border border-slate-600/60 bg-[#102436] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-bold text-white">
                  {state.name || 'Student Builder'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 border border-teal-400/50 px-2.5 py-0.5 text-xs font-bold text-[#5eead4]">
                  <ShieldCheck className="h-3.5 w-3.5" /> LOCAL SYNC
                </span>
              </div>
              <p className="text-sm text-slate-200">
                {state.goal} · {state.year} · {state.level}
              </p>
            </div>
            <button
              onClick={onEditProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-[#f1f7fb] px-4 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white transition"
            >
              <UserCog className="h-4 w-4" /> Edit Profile
            </button>
          </div>

          {/* Language Switcher */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#5eead4]">
              <Globe className="h-4 w-4" /> Language / भाषा
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateState('lang', 'en')}
                className={`rounded-xl border py-3 text-sm font-bold transition ${
                  state.lang === 'en'
                    ? 'border-white bg-[#f1f7fb] text-[#0f354b]'
                    : 'border-slate-600 bg-[#0d1e2d] text-slate-100 hover:bg-[#142d42]'
                }`}
              >
                English
              </button>
              <button
                onClick={() => updateState('lang', 'hi')}
                className={`rounded-xl border py-3 text-sm font-bold transition ${
                  state.lang === 'hi'
                    ? 'border-white bg-[#f1f7fb] text-[#0f354b]'
                    : 'border-slate-600 bg-[#0d1e2d] text-slate-100 hover:bg-[#142d42]'
                }`}
              >
                हिन्दी (Hinglish)
              </button>
            </div>
          </div>

          {/* Daily Time Budget */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#5eead4]">
              <Clock className="h-4 w-4" /> Daily Study Budget
            </div>
            <div className="grid grid-cols-5 gap-2.5">
              {TIME_OPTIONS.map((opt) => {
                const active = state.dailyMinutes === opt.mins;
                return (
                  <button
                    key={opt.mins}
                    onClick={() => setDailyMinutes(opt.mins)}
                    className={`rounded-xl border py-3 text-sm font-mono font-bold transition ${
                      active
                        ? 'border-white bg-[#f1f7fb] text-[#0f354b]'
                        : 'border-slate-600 bg-[#0d1e2d] text-slate-100 hover:bg-[#142d42]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display & Focus Controls */}
          <div className="grid gap-3 sm:grid-cols-3">
            <button
              onClick={() => updateState('quality3d', state.quality3d === 'full' ? 'lite' : 'full')}
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-slate-600 bg-[#0d1e2d] p-4 text-left hover:bg-[#142d42] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Sparkles className="h-4 w-4 text-[#5eead4]" /> 3D Engine
              </span>
              <span className="text-xs font-mono font-bold text-[#5eead4]">
                {state.quality3d.toUpperCase()}
              </span>
            </button>

            <button
              onClick={() => updateState('reducedMotion', !state.reducedMotion)}
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-slate-600 bg-[#0d1e2d] p-4 text-left hover:bg-[#142d42] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Gauge className="h-4 w-4 text-sky-300" /> Reduced Motion
              </span>
              <span className="text-xs font-mono font-bold text-sky-300">
                {state.reducedMotion ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={() => updateState('examMode', !state.examMode)}
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-slate-600 bg-[#0d1e2d] p-4 text-left hover:bg-[#142d42] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <BookOpen className="h-4 w-4 text-amber-300" /> Exam Mode
              </span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {state.examMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* Data Backup & Reset */}
          <div className="rounded-2xl border border-slate-600/60 bg-[#102436] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">Data &amp; Backup</span>
              <span className="text-xs font-mono text-slate-300">
                XP: {state.xp} · Streak: {state.streak}d
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              Your local progress stays privately in this browser. Download a JSON backup anytime.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={exportData}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f1f7fb] px-4 py-2.5 text-sm font-bold text-[#0f354b] hover:bg-white transition"
              >
                {exported ? <CheckCircle2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                {exported ? 'Backup Downloaded!' : 'Export JSON Backup'}
              </button>

              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/25 transition"
                >
                  <RotateCcw className="h-4 w-4" /> Reset Local Data
                </button>
              ) : (
                <div className="inline-flex items-center gap-2">
                  <button
                    onClick={() => {
                      resetDemo();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-600"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-slate-500 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SettingsModal;
