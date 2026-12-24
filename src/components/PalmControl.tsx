import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Hand,
  Volume2,
  VolumeX,
  X,
  Loader2,
  CameraOff,
} from 'lucide-react';

export type PalmGesture =
  | 'idle'
  | 'slide'
  | 'palm'
  | 'index'
  | 'peace'
  | 'three'
  | 'pinch'
  | 'thumb_up'
  | 'fist';

export type ControlMode = 'auto' | 'slide' | 'fx';

type TickKind = 'swipe' | 'click' | 'back' | 'zoom' | 'top' | 'surge' | 'replay';

export interface PalmControlProps {
  active: boolean;
  onToggle: (next: boolean) => void;
  onStepHub?: (direction: 1 | -1) => void;
  onBackHub?: () => void;
  onToggleZoom?: () => void;
  onScrollTop?: () => void;
  onParallax?: (x: number, y: number, palmActive: boolean, spread: number) => void;
  onSurge?: (strength: number, freshBurst: boolean) => void;
  onFistProgress?: (progress: number) => void;
  onReplayLogo?: () => void;
  onClickFeedback?: (label: string) => void;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
}

interface Landmark {
  x: number;
  y: number;
  z: number;
}

interface HandLandmarkerLike {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => { landmarks?: Landmark[][] };
  close?: () => void;
}

const VISION_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs';
const WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const INFERENCE_INTERVAL_MS = 42;
const FIST_HOLD_MS = 800;
const ACTION_HOLD_MS = 500;
const PINCH_HOLD_SURGE_MS = 460;
const SWIPE_WINDOW_MS = 700;
const SWIPE_MIN_TRAVEL = 0.11;
const SWIPE_COOLDOWN_MS = 650;
const ACTION_COOLDOWN_MS = 1150;
const REPLAY_COOLDOWN_MS = 4500;
const SURGE_COOLDOWN_MS = 1400;

const HAND_CONNECTIONS: ReadonlyArray<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const GESTURE_COLORS: Record<PalmGesture, string> = {
  idle: '#94a3b8',
  slide: '#38bdf8',
  index: '#38bdf8',
  palm: '#34d399',
  peace: '#60a5fa',
  three: '#2dd4bf',
  pinch: '#c084fc',
  thumb_up: '#fb923c',
  fist: '#fcd34d',
};

function dist2D(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function dist3D(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.65);
}

function isFingerExtended(lm: Landmark[], tipIdx: number, pipIdx: number): boolean {
  const wrist = lm[0];
  return dist2D(lm[tipIdx], wrist) > dist2D(lm[pipIdx], wrist) * 1.1;
}

function isThumbUpPose(lm: Landmark[], scale: number): boolean {
  const thumbTipAboveMcp = lm[2].y - lm[4].y > scale * 0.42;
  const thumbTipAboveIndexMcp = lm[5].y - lm[4].y > scale * 0.2;
  return thumbTipAboveMcp && thumbTipAboveIndexMcp;
}

function isTruePinch(lm: Landmark[], scale: number, upCount: number, spread: number): boolean {
  if (upCount >= 4 && spread > 0.62) return false;
  const tipDist = dist3D(lm[4], lm[8]) / scale;
  const thumbToIndexBase = dist3D(lm[4], lm[5]) / scale;
  return tipDist < 0.26 && tipDist < thumbToIndexBase * 0.88;
}

function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[],
  w: number,
  h: number,
  gesture: PalmGesture
) {
  ctx.clearRect(0, 0, w, h);
  const strokeColor = GESTURE_COLORS[gesture];

  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.fillRect(0, 0, w, h * 0.28);
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.moveTo(lm[a].x * w, lm[a].y * h);
    ctx.lineTo(lm[b].x * w, lm[b].y * h);
  }
  ctx.stroke();

  const tips = new Set([4, 8, 12, 16, 20]);
  for (let i = 0; i < lm.length; i++) {
    ctx.fillStyle = tips.has(i) ? '#f8fafc' : strokeColor;
    ctx.beginPath();
    ctx.arc(lm[i].x * w, lm[i].y * h, tips.has(i) ? 3 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function performScroll(deltaY: number, container?: HTMLElement | null) {
  if (container) {
    container.scrollTop += deltaY;
    return;
  }
  const before = window.scrollY;
  window.scrollBy(0, deltaY);
  if (window.scrollY === before && document.scrollingElement) {
    document.scrollingElement.scrollTop += deltaY;
  }
}

function findClickableUnderPoint(x: number, y: number): HTMLElement | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  if (!el) return null;
  if (el.closest('[data-palm-hud="true"]')) return null;
  const target = el.closest('button, a, [role="button"]') as HTMLElement | null;
  if (!target) return null;
  if ((target as HTMLButtonElement).disabled) return null;
  return target;
}

function playFeedbackTick(
  audioCtxRef: React.MutableRefObject<AudioContext | null>,
  kind: TickKind
) {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtor();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const cfg: Record<
      TickKind,
      { type: OscillatorType; f1: number; f2: number; dur: number; vol: number }
    > = {
      swipe: { type: 'sine', f1: 520, f2: 680, dur: 0.065, vol: 0.08 },
      click: { type: 'triangle', f1: 780, f2: 1040, dur: 0.05, vol: 0.09 },
      back: { type: 'sine', f1: 620, f2: 430, dur: 0.075, vol: 0.08 },
      zoom: { type: 'triangle', f1: 380, f2: 660, dur: 0.095, vol: 0.085 },
      top: { type: 'sine', f1: 480, f2: 880, dur: 0.085, vol: 0.08 },
      surge: { type: 'sine', f1: 240, f2: 96, dur: 0.22, vol: 0.13 },
      replay: { type: 'triangle', f1: 330, f2: 660, dur: 0.12, vol: 0.09 },
    };

    const c = cfg[kind];
    osc.type = c.type;
    osc.frequency.setValueAtTime(c.f1, now);
    osc.frequency.exponentialRampToValueAtTime(c.f2, now + c.dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(c.vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + c.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + c.dur + 0.02);
  } catch {
    // ignore audio block
  }
}

function getGestureMeta(
  gesture: PalmGesture,
  holdPct: number,
  pinchPct: number,
  slideHint: string,
  mode: ControlMode
): { title: string; effect: string } {
  switch (gesture) {
    case 'fist':
      return { title: `Mutthi hold ${holdPct}%`, effect: 'Zeyloq Hex-Z logo replay' };
    case 'pinch':
      return mode === 'slide'
        ? { title: 'Pinch click', effect: 'Release to click under dot' }
        : pinchPct >= 100
        ? { title: '3D Surge active', effect: 'Shockwave & glow ripple' }
        : { title: `Pinch ${pinchPct}%`, effect: 'Release = click · Hold = 3D surge' };
    case 'peace':
      return { title: `2 fingers ${holdPct}%`, effect: 'Back (Peeche history)' };
    case 'three':
      return { title: `3 fingers ${holdPct}%`, effect: 'Toggle 3D zoom' };
    case 'thumb_up':
      return { title: `Thumb up ${holdPct}%`, effect: 'Scroll to top' };
    case 'palm':
      return {
        title: slideHint || (mode === 'fx' ? 'Open palm 3D tilt' : 'Hand tracking active'),
        effect:
          mode === 'fx'
            ? 'Heavy 3D tilt & aurora expand'
            : 'Swipe ←/→ · Up/Down · Pinch click',
      };
    case 'slide':
    case 'index':
      return {
        title: slideHint || 'Slide active',
        effect: 'Swipe ←/→ · Up/Down · Pinch click',
      };
    default:
      return {
        title: 'Show your hand',
        effect:
          mode === 'slide'
            ? 'Scroll + swipe + pinch click'
            : mode === 'fx'
            ? 'Dramatic 3D effects + pinch'
            : '24fps local tracking ready',
      };
  }
}

export const PalmControl: React.FC<PalmControlProps> = ({
  active,
  onToggle,
  onStepHub,
  onBackHub,
  onToggleZoom,
  onScrollTop,
  onParallax,
  onSurge,
  onFistProgress,
  onReplayLogo,
  onClickFeedback,
  scrollContainerRef,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [mode, setMode] = useState<ControlMode>('auto');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [gesture, setGesture] = useState<PalmGesture>('idle');
  const [holdPct, setHoldPct] = useState<number>(0);
  const [pinchPct, setPinchPct] = useState<number>(0);
  const [slideHint, setSlideHint] = useState<string>('');
  const [handSeen, setHandSeen] = useState<boolean>(false);
  const [clickFlash, setClickFlash] = useState<boolean>(false);
  const [surgePulseId, setSurgePulseId] = useState<number>(0);

  const modeRef = useRef<ControlMode>(mode);
  modeRef.current = mode;

  const soundRef = useRef<boolean>(soundEnabled);
  soundRef.current = soundEnabled;

  const callbacksRef = useRef({
    onStepHub,
    onBackHub,
    onToggleZoom,
    onScrollTop,
    onParallax,
    onSurge,
    onFistProgress,
    onReplayLogo,
    onClickFeedback,
  });
  callbacksRef.current = {
    onStepHub,
    onBackHub,
    onToggleZoom,
    onScrollTop,
    onParallax,
    onSurge,
    onFistProgress,
    onReplayLogo,
    onClickFeedback,
  };

  const emitTick = (kind: TickKind) => {
    if (!soundRef.current) return;
    playFeedbackTick(audioCtxRef, kind);
  };

  useEffect(() => {
    if (!active) {
      setStatus('idle');
      setErrorMsg('');
      setGesture('idle');
      setHoldPct(0);
      setPinchPct(0);
      setSlideHint('');
      setHandSeen(false);
      setClickFlash(false);
      callbacksRef.current.onParallax?.(0, 0, false, 0);
      callbacksRef.current.onFistProgress?.(0);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let stream: MediaStream | null = null;
    let landmarker: HandLandmarkerLike | null = null;

    let lastInferenceAt = 0;
    let lastVideoTime = -1;
    let holdGesture: PalmGesture = 'idle';
    let holdStartedAt = 0;
    let lastReplayAt = 0;
    let lastActionAt = 0;
    let lastSwipeAt = 0;
    let lastSurgeAt = 0;

    let isPinching = false;
    let pinchStartedAt = 0;
    let surgeTriggeredThisPinch = false;
    let lastUiPinchPct = 0;

    let targetX = 0.5;
    let targetY = 0.5;
    let smoothX = 0.5;
    let smoothY = 0.5;
    let swipeHistory: Array<{ x: number; y: number; t: number }> = [];
    let holdClearFrames = 0;

    let lastUiGesture: PalmGesture = 'idle';
    let lastUiHoldPct = 0;
    let lastUiSeen = false;
    let lastHintClearAt = 0;
    let clickFlashTimer = 0;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      if (clickFlashTimer) window.clearTimeout(clickFlashTimer);
      if (stream) {
        stream.getTracks().forEach((tr) => tr.stop());
        stream = null;
      }
      if (landmarker?.close) {
        try {
          landmarker.close();
        } catch {
          // ignore
        }
        landmarker = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      callbacksRef.current.onParallax?.(0, 0, false, 0);
      callbacksRef.current.onFistProgress?.(0);
    };

    const start = async () => {
      setStatus('loading');
      setErrorMsg('');

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setErrorMsg('Camera is not supported in this browser.');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false,
        });
      } catch {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg('Camera permission denied. Allow access and retry.');
        }
        return;
      }

      if (cancelled) {
        cleanup();
        return;
      }

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {});
      }

      try {
        const dynamicImport = new Function('u', 'return import(u)') as (
          url: string
        ) => Promise<{
          FilesetResolver: {
            forVisionTasks: (wasmPath: string) => Promise<unknown>;
          };
          HandLandmarker: {
            createFromOptions: (
              fileset: unknown,
              options: Record<string, unknown>
            ) => Promise<HandLandmarkerLike>;
          };
        }>;
        const vision = await dynamicImport(VISION_CDN);
        const fileset = await vision.FilesetResolver.forVisionTasks(WASM_CDN);

        try {
          landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.5,
          });
        } catch {
          landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.5,
          });
        }
      } catch {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg('Could not load hand tracker. Check internet and retry.');
          cleanup();
        }
        return;
      }

      if (cancelled) {
        cleanup();
        return;
      }

      setStatus('ready');

      const resetHold = () => {
        if (holdGesture !== 'idle' || lastUiHoldPct !== 0) {
          holdGesture = 'idle';
          holdStartedAt = 0;
          lastUiHoldPct = 0;
          setHoldPct(0);
          callbacksRef.current.onFistProgress?.(0);
        }
      };

      const triggerClickAtCursor = () => {
        const vx = Math.max(8, Math.min(window.innerWidth - 8, smoothX * window.innerWidth));
        const vy = Math.max(8, Math.min(window.innerHeight - 8, smoothY * window.innerHeight));
        const clickable = findClickableUnderPoint(vx, vy);
        setClickFlash(true);
        if (clickFlashTimer) window.clearTimeout(clickFlashTimer);
        clickFlashTimer = window.setTimeout(() => setClickFlash(false), 220);

        if (clickable) {
          clickable.click();
          const label =
            clickable.getAttribute('aria-label') ||
            clickable.textContent?.trim().slice(0, 24) ||
            'Button';
          setSlideHint(`Clicked: ${label}`);
          lastHintClearAt = performance.now() + 900;
          emitTick('click');
          callbacksRef.current.onClickFeedback?.(`Pinch click: ${label}`);
        } else {
          setSlideHint('Pinch tap (no button)');
          lastHintClearAt = performance.now() + 650;
          emitTick('click');
        }
      };

      const loop = () => {
        if (cancelled) return;
        const vid = videoRef.current;
        const overlay = overlayRef.current;
        const now = performance.now();
        const curMode = modeRef.current;

        smoothX += (targetX - smoothX) * 0.24;
        smoothY += (targetY - smoothY) * 0.24;
        if (cursorRef.current) {
          const vx = Math.max(16, Math.min(window.innerWidth - 16, smoothX * window.innerWidth));
          const vy = Math.max(16, Math.min(window.innerHeight - 16, smoothY * window.innerHeight));
          cursorRef.current.style.transform = `translate3d(${vx}px, ${vy}px, 0) translate(-50%, -50%)`;
        }

        if (lastHintClearAt && now > lastHintClearAt) {
          lastHintClearAt = 0;
          setSlideHint('');
        }

        if (
          vid &&
          overlay &&
          landmarker &&
          vid.readyState >= 2 &&
          now - lastInferenceAt >= INFERENCE_INTERVAL_MS
        ) {
          lastInferenceAt = now;
          if (vid.currentTime !== lastVideoTime) {
            lastVideoTime = vid.currentTime;
            const res = landmarker.detectForVideo(vid, now);
            const lm = res.landmarks?.[0];
            const ctx = overlay.getContext('2d');

            if (lm && lm.length >= 21) {
              if (!lastUiSeen) {
                lastUiSeen = true;
                setHandSeen(true);
              }

              const scale = Math.max(0.06, dist2D(lm[0], lm[9]));
              const indexUp = isFingerExtended(lm, 8, 6);
              const middleUp = isFingerExtended(lm, 12, 10);
              const ringUp = isFingerExtended(lm, 16, 14);
              const pinkyUp = isFingerExtended(lm, 20, 18);
              const upCount = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;

              const spread = Math.min(
                1,
                Math.max(0, (dist2D(lm[4], lm[20]) / scale - 0.55) / 1.45)
              );

              const rawAnchor = indexUp ? lm[8] : lm[9];
              targetX = 1 - rawAnchor.x;
              targetY = rawAnchor.y;

              // Always track palm center (lm[9]) for swipe so index-finger flicker never fakes a Y jump
              const swipeX = 1 - lm[9].x;
              const swipeY = lm[9].y;

              const normX = targetX * 2 - 1;
              const normY = targetY * 2 - 1;

              let detected: PalmGesture = 'idle';
              if (upCount === 0 && isThumbUpPose(lm, scale)) {
                detected = 'thumb_up';
              } else if (upCount === 0) {
                detected = 'fist';
              } else if (isTruePinch(lm, scale, upCount, spread)) {
                detected = 'pinch';
              } else if (indexUp && !middleUp && !ringUp && !pinkyUp) {
                detected = 'index';
              } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
                detected = 'peace';
              } else if (indexUp && middleUp && ringUp && !pinkyUp) {
                detected = 'three';
              } else if (upCount >= 4) {
                detected = curMode === 'slide' ? 'slide' : 'palm';
              } else {
                detected = 'slide';
              }

              // Only clear swipe history after a sustained fist/pinch hold (not 1-frame flickers during fast waves)
              if (detected === 'fist' || detected === 'pinch') {
                holdClearFrames += 1;
                if (holdClearFrames >= 3) {
                  swipeHistory = [];
                }
              } else {
                holdClearFrames = 0;
              }

              if (
                detected === 'fist' ||
                detected === 'peace' ||
                detected === 'three' ||
                detected === 'thumb_up'
              ) {
                if (holdGesture !== detected) {
                  holdGesture = detected;
                  holdStartedAt = now;
                  callbacksRef.current.onFistProgress?.(0);
                }
                const targetMs = detected === 'fist' ? FIST_HOLD_MS : ACTION_HOLD_MS;
                const progress = Math.min(1, (now - holdStartedAt) / targetMs);
                const pct = Math.round(progress * 100);
                if (pct !== lastUiHoldPct) {
                  lastUiHoldPct = pct;
                  setHoldPct(pct);
                }
                callbacksRef.current.onFistProgress?.(detected === 'fist' ? progress : 0);

                if (progress >= 1) {
                  if (detected === 'fist' && now - lastReplayAt > REPLAY_COOLDOWN_MS) {
                    lastReplayAt = now;
                    resetHold();
                    swipeHistory = [];
                    emitTick('replay');
                    callbacksRef.current.onReplayLogo?.();
                  } else if (detected !== 'fist' && now - lastActionAt > ACTION_COOLDOWN_MS) {
                    lastActionAt = now;
                    resetHold();
                    swipeHistory = [];
                    if (detected === 'peace') {
                      emitTick('back');
                      callbacksRef.current.onBackHub?.();
                    }
                    if (detected === 'three' && curMode !== 'slide') {
                      emitTick('zoom');
                      callbacksRef.current.onToggleZoom?.();
                    }
                    if (detected === 'thumb_up') {
                      emitTick('top');
                      callbacksRef.current.onScrollTop?.();
                    }
                  }
                }
              } else {
                resetHold();
              }

              if (detected === 'pinch') {
                if (!isPinching) {
                  isPinching = true;
                  pinchStartedAt = now;
                  surgeTriggeredThisPinch = false;
                }
                const heldMs = now - pinchStartedAt;
                if (curMode !== 'slide') {
                  const pct = Math.min(100, Math.round((heldMs / PINCH_HOLD_SURGE_MS) * 100));
                  if (pct !== lastUiPinchPct) {
                    lastUiPinchPct = pct;
                    setPinchPct(pct);
                  }
                  if (heldMs >= PINCH_HOLD_SURGE_MS && now - lastSurgeAt > SURGE_COOLDOWN_MS) {
                    lastSurgeAt = now;
                    surgeTriggeredThisPinch = true;
                    setSurgePulseId((n) => n + 1);
                    emitTick('surge');
                    callbacksRef.current.onClickFeedback?.('3D Surge shockwave');
                    callbacksRef.current.onSurge?.(1, true);
                    callbacksRef.current.onParallax?.(normX, normY, true, 0.72);
                  }
                }
              } else {
                if (isPinching) {
                  const heldMs = now - pinchStartedAt;
                  if (heldMs < PINCH_HOLD_SURGE_MS && !surgeTriggeredThisPinch) {
                    triggerClickAtCursor();
                  }
                  isPinching = false;
                  surgeTriggeredThisPinch = false;
                  if (lastUiPinchPct !== 0) {
                    lastUiPinchPct = 0;
                    setPinchPct(0);
                  }
                }
              }

              const navAllowed =
                curMode !== 'fx' &&
                detected !== 'fist' &&
                detected !== 'pinch' &&
                detected !== 'thumb_up';

              if (navAllowed) {
                swipeHistory.push({ x: swipeX, y: swipeY, t: now });
                while (swipeHistory.length > 0 && now - swipeHistory[0].t > SWIPE_WINDOW_MS) {
                  swipeHistory.shift();
                }

                let swipingSideways = false;
                if (swipeHistory.length >= 2) {
                  let minPt = swipeHistory[0];
                  let maxPt = swipeHistory[0];
                  for (let i = 1; i < swipeHistory.length; i++) {
                    const pt = swipeHistory[i];
                    if (pt.x < minPt.x) minPt = pt;
                    if (pt.x > maxPt.x) maxPt = pt;
                  }
                  const rightDX = swipeX - minPt.x;
                  const rightDY = swipeY - minPt.y;
                  const leftDX = maxPt.x - swipeX;
                  const leftDY = swipeY - maxPt.y;

                  const movingRight = rightDX >= leftDX;
                  const bestDX = movingRight ? rightDX : leftDX;
                  const bestDY = movingRight ? rightDY : leftDY;
                  swipingSideways =
                    bestDX > 0.035 && bestDX > Math.abs(bestDY) * 1.05;

                  if (
                    now - lastSwipeAt > SWIPE_COOLDOWN_MS &&
                    bestDX >= SWIPE_MIN_TRAVEL &&
                    bestDX > Math.abs(bestDY) * 1.15
                  ) {
                    const dir: 1 | -1 = movingRight ? 1 : -1;
                    lastSwipeAt = now;
                    swipeHistory = [];
                    emitTick('swipe');
                    callbacksRef.current.onStepHub?.(dir);
                    setSlideHint(dir === 1 ? 'Aage → Next hub' : '← Peeche hub');
                    lastHintClearAt = now + 900;
                  }
                }

                if (!swipingSideways) {
                  if (swipeY < 0.28) {
                    const strength = (0.28 - swipeY) / 0.28;
                    performScroll(-(11 + strength * 28), scrollContainerRef?.current);
                    setSlideHint('↑ Upar scroll');
                    lastHintClearAt = now + 400;
                  } else if (swipeY > 0.72) {
                    const strength = (swipeY - 0.72) / 0.28;
                    performScroll(11 + strength * 28, scrollContainerRef?.current);
                    setSlideHint('↓ Neeche scroll');
                    lastHintClearAt = now + 400;
                  }
                }
              }

              if (
                curMode === 'fx' &&
                (detected === 'palm' || (detected === 'pinch' && surgeTriggeredThisPinch))
              ) {
                callbacksRef.current.onParallax?.(normX, normY, true, spread);
              } else if (curMode === 'auto' && detected === 'palm') {
                callbacksRef.current.onParallax?.(normX * 0.45, normY * 0.45, false, spread * 0.25);
              } else if (curMode === 'slide') {
                callbacksRef.current.onParallax?.(0, 0, false, 0);
              } else if (!surgeTriggeredThisPinch) {
                callbacksRef.current.onParallax?.(normX * 0.3, normY * 0.3, false, 0);
              }

              if (detected !== lastUiGesture) {
                lastUiGesture = detected;
                setGesture(detected);
              }

              if (ctx) {
                drawSkeleton(ctx, lm, overlay.width, overlay.height, detected);
              }
            } else {
              resetHold();
              swipeHistory = [];
              holdClearFrames = 0;
              isPinching = false;
              surgeTriggeredThisPinch = false;
              if (lastUiPinchPct !== 0) {
                lastUiPinchPct = 0;
                setPinchPct(0);
              }
              if (lastUiSeen) {
                lastUiSeen = false;
                setHandSeen(false);
              }
              if (lastUiGesture !== 'idle') {
                lastUiGesture = 'idle';
                setGesture('idle');
              }
              callbacksRef.current.onParallax?.(0, 0, false, 0);
              if (ctx) ctx.clearRect(0, 0, overlay.width, overlay.height);
            }
          }
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
    };

    void start();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [active, scrollContainerRef]);

  if (!active) return null;

  const meta = getGestureMeta(gesture, holdPct, pinchPct, slideHint, mode);
  const isTimed =
    gesture === 'fist' || gesture === 'peace' || gesture === 'three' || gesture === 'thumb_up';
  const barScale = isTimed
    ? holdPct / 100
    : gesture === 'pinch'
    ? mode === 'slide'
      ? 1
      : pinchPct / 100
    : gesture === 'palm' && mode === 'fx'
    ? 0.72
    : handSeen
    ? 0.35
    : 0;

  return (
    <>
      {surgePulseId > 0 && (
        <div
          key={surgePulseId}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
        >
          <style>{`
            @keyframes zlq-palm-surge-ring {
              0% { transform: scale(0.08); opacity: 0.9; }
              100% { transform: scale(2.6); opacity: 0; }
            }
            @keyframes zlq-palm-surge-flash {
              0% { opacity: 0.28; }
              100% { opacity: 0; }
            }
          `}</style>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(192,132,252,0.55), rgba(56,189,248,0.22) 38%, transparent 72%)',
              animation: 'zlq-palm-surge-flash 0.65s ease-out forwards',
            }}
          />
          <div
            className="h-[52vmin] w-[52vmin] rounded-full border-2 border-purple-300/80"
            style={{ animation: 'zlq-palm-surge-ring 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
          />
          <div
            className="absolute h-[42vmin] w-[42vmin] rounded-full border-2 border-cyan-300/75"
            style={{ animation: 'zlq-palm-surge-ring 0.95s cubic-bezier(0.16, 1, 0.3, 1) 0.08s forwards' }}
          />
        </div>
      )}

      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 rounded-full border-2 transition-[opacity,width,height,background-color] duration-150 ${
          handSeen && status === 'ready' ? 'opacity-95' : 'opacity-0'
        } ${clickFlash ? 'h-9 w-9' : gesture === 'pinch' ? 'h-7 w-7' : 'h-5 w-5'}`}
        style={{
          borderColor: clickFlash ? '#38bdf8' : GESTURE_COLORS[gesture],
          backgroundColor: clickFlash
            ? 'rgba(56, 189, 248, 0.35)'
            : `${GESTURE_COLORS[gesture]}33`,
          boxShadow: `0 0 ${gesture === 'pinch' ? 24 : 16}px ${
            clickFlash ? '#38bdf8aa' : `${GESTURE_COLORS[gesture]}88`
          }`,
        }}
      >
        {gesture === 'pinch' && mode !== 'slide' && pinchPct > 0 && pinchPct < 100 && (
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="#c084fc"
              strokeWidth="3"
              strokeDasharray={`${(pinchPct / 100) * 94.2} 94.2`}
            />
          </svg>
        )}
      </div>

      <aside
        data-palm-hud="true"
        aria-label="Palm Control live camera tracker"
        className="fixed bottom-16 left-4 z-40 w-[264px] rounded-xl border border-white/15 bg-[#040a12]/92 p-3 text-slate-100 shadow-2xl shadow-black/55 backdrop-blur-md"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-100">
            <Hand className="h-3.5 w-3.5 text-emerald-300" />
            <span className="whitespace-nowrap">Palm Control</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-label={soundEnabled ? 'Mute gesture sounds' : 'Enable gesture sounds'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close Palm Control"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-3 gap-1 rounded-lg bg-white/6 p-0.5">
          {(
            [
              { id: 'slide', label: 'Slide' },
              { id: 'auto', label: 'Auto' },
              { id: 'fx', label: '3D FX' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-md py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                mode === item.id
                  ? 'bg-emerald-400/25 text-emerald-100'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-white/10 bg-slate-950/90">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full -scale-x-100 object-cover opacity-80"
          />
          <canvas
            ref={overlayRef}
            width={240}
            height={180}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {status === 'ready' && (
            <div className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-center">
              <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                Upar zone · Scroll ↑
              </span>
            </div>
          )}
          {status === 'ready' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex justify-center">
              <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                Neeche zone · Scroll ↓
              </span>
            </div>
          )}

          {status === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/85 px-3 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
              <span className="text-xs text-slate-200">Starting hand tracking</span>
            </div>
          )}

          {status === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-950/92 px-3 text-center">
              <CameraOff className="h-4 w-4 text-rose-300" />
              <span className="text-xs leading-snug text-slate-200">{errorMsg}</span>
            </div>
          )}
        </div>

        <div className="mt-2.5 space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-slate-100">
              {status === 'ready'
                ? meta.title
                : status === 'loading'
                ? 'Loading model'
                : status === 'error'
                ? 'Camera unavailable'
                : 'Idle'}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {isTimed ? `${holdPct}%` : gesture === 'pinch' && mode !== 'slide' ? `${pinchPct}%` : '24fps'}
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-400">
            {status === 'ready' ? meta.effect : 'Video stays inside browser'}
          </p>

          <div className="pt-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full origin-left transition-transform duration-100 ease-out"
                style={{
                  transform: `scaleX(${barScale})`,
                  backgroundColor: GESTURE_COLORS[gesture],
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 pt-1.5">
            <button
              type="button"
              onClick={() => {
                emitTick('swipe');
                onStepHub?.(-1);
              }}
              aria-label="Previous hub"
              className="flex h-7 items-center justify-center rounded-md border border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                emitTick('swipe');
                onStepHub?.(1);
              }}
              aria-label="Next hub"
              className="flex h-7 items-center justify-center rounded-md border border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => performScroll(-360, scrollContainerRef?.current)}
              aria-label="Scroll up"
              className="flex h-7 items-center justify-center rounded-md border border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => performScroll(360, scrollContainerRef?.current)}
              aria-label="Scroll down"
              className="flex h-7 items-center justify-center rounded-md border border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default PalmControl;
