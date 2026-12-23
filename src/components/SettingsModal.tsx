import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Settings,
  Globe,
  Sparkles,
  Gauge,
  Clock,
  ShieldCheck,
  Cloud,
  Download,
  RotateCcw,
  UserCog,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { useZeyloq } from '../core/store';
import { isCloudSyncActive, supabase } from '../core/supabase';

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
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !isCloudSyncActive || !supabase) {
      setSignedInEmail(null);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSignedInEmail(data.session?.user?.email ?? null);
    });
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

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
      className="no-print fixed inset-0 z-[999] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Zeyloq Settings"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#7dd3fc]/25 bg-[#091622]/[0.96] backdrop-blur-2xl text-white shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cohesive Slate-Navy & Teal Glass Top Bar (NO flat white slab!) */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#7dd3fc]/15 bg-[#0b1f2e]/[0.92] backdrop-blur-xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#6ee7b7]/35 bg-[#6ee7b7]/[0.15] text-[#6ee7b7]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                Settings
              </h2>
              <p className="text-xs text-white/60">
                Preferences, Language, Display &amp; Data
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-white/80 hover:bg-white/15 hover:text-white transition"
            aria-label="Close Settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Student Profile Summary */}
          <div className="rounded-2xl border border-[#7dd3fc]/20 bg-[#0d2233]/[0.78] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-bold text-white">
                  {state.name || 'Student Builder'}
                </span>
                {signedInEmail ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#4aff8a]/[0.15] border border-[#4aff8a]/40 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#a7f3d0]">
                    <Cloud className="h-3 w-3" /> CLOUD SYNC
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#7dd3fc]/[0.15] border border-[#7dd3fc]/40 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#bae6fd]">
                    <ShieldCheck className="h-3 w-3" /> LOCAL SYNC
                  </span>
                )}
              </div>
              <p className="text-sm text-white/75">
                {state.goal} · {state.year} · {state.level}
              </p>
            </div>
            <button
              onClick={onEditProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#34d399] via-[#2dd4bf] to-[#38bdf8] px-4 py-2.5 text-xs font-black tracking-wide text-[#04141d] uppercase shadow-[0_6px_20px_rgba(45,212,191,0.28)] hover:brightness-110 transition"
            >
              <UserCog className="h-4 w-4" /> Edit Profile
            </button>
          </div>

          {/* Language Switcher */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#6ee7b7]">
              <Globe className="h-4 w-4" /> Language / भाषा
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateState('lang', 'en')}
                className={`rounded-xl border py-3 text-sm font-bold transition ${
                  state.lang === 'en'
                    ? 'border-[#6ee7b7]/60 bg-[#6ee7b7]/[0.18] text-[#e6f7f2]'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]'
                }`}
              >
                English
              </button>
              <button
                onClick={() => updateState('lang', 'hi')}
                className={`rounded-xl border py-3 text-sm font-bold transition ${
                  state.lang === 'hi'
                    ? 'border-[#6ee7b7]/60 bg-[#6ee7b7]/[0.18] text-[#e6f7f2]'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]'
                }`}
              >
                हिन्दी (Hinglish)
              </button>
            </div>
          </div>

          {/* Daily Time Budget */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7dd3fc]">
              <Clock className="h-4 w-4" /> Daily Study Budget
            </div>
            <div className="grid grid-cols-5 gap-2">
              {TIME_OPTIONS.map((opt) => {
                const active = state.dailyMinutes === opt.mins;
                return (
                  <button
                    key={opt.mins}
                    onClick={() => setDailyMinutes(opt.mins)}
                    className={`rounded-xl border py-2.5 text-xs sm:text-sm font-mono font-bold transition ${
                      active
                        ? 'border-[#7dd3fc]/60 bg-[#7dd3fc]/[0.18] text-[#e0f2fe]'
                        : 'border-white/15 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]'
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
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-white/15 bg-[#0d2233]/[0.65] p-4 text-left hover:bg-[#133046] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Sparkles className="h-4 w-4 text-[#6ee7b7]" /> 3D Engine
              </span>
              <span className="text-xs font-mono font-bold text-[#6ee7b7]">
                {state.quality3d.toUpperCase()}
              </span>
            </button>

            <button
              onClick={() => updateState('reducedMotion', !state.reducedMotion)}
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-white/15 bg-[#0d2233]/[0.65] p-4 text-left hover:bg-[#133046] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Gauge className="h-4 w-4 text-[#7dd3fc]" /> Reduced Motion
              </span>
              <span className="text-xs font-mono font-bold text-[#7dd3fc]">
                {state.reducedMotion ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={() => updateState('examMode', !state.examMode)}
              className="flex flex-col items-start gap-1.5 rounded-2xl border border-white/15 bg-[#0d2233]/[0.65] p-4 text-left hover:bg-[#133046] transition"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <BookOpen className="h-4 w-4 text-[#ffd479]" /> Exam Mode
              </span>
              <span className="text-xs font-mono font-bold text-[#ffd479]">
                {state.examMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* Data Backup & Reset */}
          <div className="rounded-2xl border border-white/15 bg-[#0d2233]/[0.65] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">Data &amp; Backup</span>
              <span className="text-xs font-mono text-white/65">
                XP: {state.xp} · Streak: {state.streak}d
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              {signedInEmail
                ? `Auto-syncing to cloud for ${signedInEmail}. Download a JSON backup anytime.`
                : 'Your progress stays privately in this browser. Sign in to sync across devices.'}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={exportData}
                className="inline-flex items-center gap-2 rounded-xl border border-[#7dd3fc]/40 bg-[#7dd3fc]/[0.15] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#e0f2fe] hover:bg-[#7dd3fc]/25 transition"
              >
                {exported ? <CheckCircle2 className="h-4 w-4 text-[#4aff8a]" /> : <Download className="h-4 w-4" />}
                {exported ? 'Backup Downloaded!' : 'Export JSON Backup'}
              </button>

              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-rose-200 hover:bg-rose-500/25 transition"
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
                    className="rounded-xl bg-rose-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-rose-600"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-white/80 hover:bg-white/10"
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
