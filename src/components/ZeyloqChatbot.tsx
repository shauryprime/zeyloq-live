import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessageSquare, X, Send, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import type { HubId } from '../core/hubs';
import { useZeyloq } from '../core/store';

interface ZeyloqChatbotProps {
  onJumpHub: (id: HubId) => void;
  onOpenSettings: () => void;
}

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  action?: { label: string; hub?: HubId; settings?: boolean };
}

const STARTERS = [
  'Web Dev roadmap batao',
  'DSA kaha se shuru karu?',
  'Best project idea do',
  'Resume & ATS tips'
];

function getBotReply(raw: string, lang: 'en' | 'hi'): { text: string; action?: ChatMessage['action'] } {
  const q = raw.toLowerCase();

  // DSA
  if (/(dsa|leetcode|array|dp|tree|graph|sliding|two pointer|binary search|coding|striver)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'DSA ke liye **Arrays & Hashing → Two Pointers → Sliding Window → Binary Search → Trees → Graphs → DP** order best hai. Arena me **96 curated placement questions** 10 pattern folders me ready hain.'
          : 'Best DSA order: **Arrays & Hashing → Two Pointers → Sliding Window → Binary Search → Trees → Graphs → DP**. Arena has **96 curated placement questions** across 10 pattern folders.',
      action: { label: 'Open DSA Arena', hub: 'arena' }
    };
  }

  // Roadmaps / Web / AI / Cloud / Cyber / Data
  if (/(roadmap|web|frontend|backend|mern|full.?stack|react|node|ai|ml|genai|cloud|devops|docker|cyber|data|analyst|kaha se shuru|start)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Roadmaps Hub me **6 complete tracks (96 nodes)** hain — Full-Stack Web, AI/GenAI, DSA, Cloud/DevOps, Cybersecurity, aur Data Analytics. Har node par free **Hindi YT 1-Shot** ya Official Guide link laga hai.'
          : 'Roadmaps Hub includes **6 tracks (96 nodes)**: Full-Stack Web, AI/GenAI, DSA, Cloud/DevOps, Cybersecurity, and Data Analytics — each linked to free **Hindi YT 1-Shots** or Official Guides.',
      action: { label: 'Open Roadmaps', hub: 'roadmaps' }
    };
  }

  // Projects / Studio
  if (/(project|build|studio|blueprint|portfolio|idea|github|schema|deploy)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Project Studio me **14 placement-ready blueprints** hain (Campus Tracker, Expense Splitter, RAG Chatbot Hindi/EN, E-Commerce + UPI, Kanban CRM). Har blueprint ke saath **DB Schema, APIs, aur Ready Resume Bullets** milenge.'
          : 'Project Studio has **14 placement-ready blueprints** (Campus Tracker, Expense Splitter, RAG Chatbot, E-Commerce + UPI, Kanban CRM) with **DB schemas, APIs, and copy-paste Resume Bullets**.',
      action: { label: 'Open Project Studio', hub: 'studio' }
    };
  }

  // Jobs / Radar
  if (/(job|intern|apply|hiring|radar|kanban|placement|referral|ctc)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Jobs & Radar me **live Founder-curated roles** seedha Supabase se aate hain. Ek click me **Apply ↗** ya **+ Track in Kanban** karke apna OA/interview pipeline track kar sakte ho.'
          : 'Jobs & Radar streams **live Founder-curated roles** directly from Supabase. Apply in one click or save roles into your Kanban tracker.',
      action: { label: 'Open Live Jobs', hub: 'radar' }
    };
  }

  // Resume / ATS
  if (/(resume|cv|ats|bullet|shortlist)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'ATS pass karne ke liye 1-page clean resume rakho, har project bullet me **Action Verb + Tech Stack + Impact** likho. Resume Hub me instant ATS audit aur Studio me ready project bullets milenge.'
          : 'Keep your resume 1-page, clean, and use **Action Verb + Tech Stack + Impact** bullets. Open Resume Hub for an instant audit or Studio for copy-paste project bullets.',
      action: { label: 'Open Resume Hub', hub: 'resume' }
    };
  }

  // CS Fundamentals / Prep
  if (/(os|dbms|cn|oops|sql|prep|interview|fundamental|viva|aktu|exam)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Placement interviews ke liye **OS, DBMS, CN, aur OOPs** core topics **Prep Hub** me ready hain. Exam chal rahe ho to Settings me **Exam Mode** ON kar sakte ho taaki streak tootegi nahi.'
          : 'Core CS revision (**OS, DBMS, CN, OOPs**) is organized inside **Prep Hub**. During university exams, turn on **Exam Mode** inside Settings to protect your streak.',
      action: { label: 'Open Prep Hub', hub: 'prep' }
    };
  }

  // Settings / Language / 3D / Phone lag
  if (/(setting|lang|hindi|english|lag|slow|3d|lite|phone|mobile|dark|reset)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Phone me smooth chalane ke liye **Settings → 3D Engine: LITE** switch kar do. Wahi se **English / हिन्दी** toggle aur daily study hours bhi change ho jayenge.'
          : 'For smoother phone performance, open **Settings → 3D Engine: LITE**. You can also switch **English / हिन्दी** and adjust daily study hours there.',
      action: { label: 'Open Settings', settings: true }
    };
  }

  // Founder
  if (/(founder|shaury|ceo|owner|who made|kisne banaya|contact)/.test(q)) {
    return {
      text: 'Zeyloq ke Founder & CEO **Shaury Srivastava** hain (`B.Tech CSE`, Dr. A.P.J. Abdul Kalam Technical University, Lucknow). Unka profile aur contact links **Founder** tab me milenge.',
      action: { label: 'View Founder Hub', hub: 'identity' }
    };
  }

  // Daily plan / Greeting
  if (/(hi|hello|hey|namaste|plan|today|mission|timer|pomodoro)/.test(q)) {
    return {
      text:
        lang === 'hi'
          ? 'Hey! Main **Zeyloq Helper** hoon. Aaj ka focus decide karna ho to **Home → Today’s Mission** kholo, ya seedha pucho: *roadmap, DSA, project idea, jobs, resume,* ya *settings*.'
          : 'Hey! I’m **Zeyloq Helper**. Open **Home → Today’s Mission** for your daily plan, or ask me about *roadmaps, DSA, project ideas, jobs, resume,* or *settings*.',
      action: { label: 'Go to Home', hub: 'command' }
    };
  }

  // Fallback
  return {
    text:
      lang === 'hi'
        ? 'Iska direct shortcut try karo: **"DSA kaha se shuru karu?"**, **"Web Dev roadmap"**, **"Best project idea"**, ya **"Jobs"**. Neeche buttons se seedha hub khol sakte ho.'
        : 'Try asking about **"DSA patterns"**, **"Web Dev roadmap"**, **"Project ideas"**, **"Resume tips"**, or **"Live jobs"** — I’ll jump you straight to the right hub.',
    action: { label: 'Explore Roadmaps', hub: 'roadmaps' }
  };
}

export const ZeyloqChatbot: React.FC<ZeyloqChatbotProps> = ({ onJumpHub, onOpenSettings }) => {
  const { state } = useZeyloq();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'bot',
      text:
        state.lang === 'hi'
          ? 'Namaste! Main **Zeyloq Helper** hoon. Roadmap, DSA, Projects, Jobs ya Resume — kuch bhi pucho.'
          : 'Hey! I’m **Zeyloq Helper**. Ask about Roadmaps, DSA, Projects, Jobs, or Resume — zero clutter.'
    }
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = getBotReply(clean, state.lang);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      { id: `b-${Date.now() + 1}`, role: 'bot', text: reply.text, action: reply.action }
    ]);
    setInput('');
  };

  const resetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'bot',
        text:
          state.lang === 'hi'
            ? 'Chat clear! Batao aaj kya padhna ya banana hai?'
            : 'Chat cleared! What do you want to learn or build today?'
      }
    ]);
  };

  const runAction = (action: NonNullable<ChatMessage['action']>) => {
    setOpen(false);
    if (action.settings) {
      onOpenSettings();
    } else if (action.hub) {
      onJumpHub(action.hub);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Minimal floating trigger button — positioned cleanly above MobileBottomNav */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Zeyloq Assistant"
          title="Zeyloq Helper"
          className="no-print fixed bottom-[76px] right-3.5 md:bottom-6 md:right-6 z-[990] inline-flex h-11 w-11 md:h-12 md:w-auto md:px-4 items-center justify-center gap-2 rounded-full border border-[#6ee7b7]/45 bg-[#091c28]/[0.92] backdrop-blur-xl text-[#a7f3d0] shadow-[0_8px_28px_rgba(0,0,0,0.55)] hover:border-[#4aff8a]/70 hover:bg-[#0d2838] transition active:scale-95"
        >
          <MessageSquare className="h-5 w-5 shrink-0" />
          <span className="hidden md:inline text-xs font-bold tracking-wide text-white">
            Ask Zeyloq
          </span>
        </button>
      )}

      {/* Compact bottom sheet on mobile / floating drawer on desktop */}
      {open && (
        <div
          className="no-print fixed inset-0 z-[999] flex items-end md:items-end justify-center md:justify-end bg-black/40 md:bg-transparent backdrop-blur-[2px] md:backdrop-blur-none md:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex w-full md:w-[360px] h-[66vh] max-h-[520px] md:h-[490px] flex-col rounded-t-2xl md:rounded-2xl border border-[#7dd3fc]/25 bg-[#081520]/[0.96] backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.75)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1f2e]/[0.85] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#6ee7b7]/[0.16] border border-[#6ee7b7]/35 text-[#6ee7b7]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-sm font-black text-white leading-tight">Zeyloq Helper</div>
                  <div className="text-[10px] font-mono text-[#6ee7b7] leading-tight">
                    Instant · Offline Ready
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={resetChat}
                  aria-label="Clear Chat"
                  title="Clear Chat"
                  className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close Assistant"
                  className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-[#e6f7f2] to-[#d6edf7] text-[#08202c] font-semibold rounded-br-sm'
                        : 'border border-white/10 bg-white/[0.06] text-white/90 rounded-bl-sm'
                    }`}
                  >
                    {m.text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                      part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={idx} className={m.role === 'user' ? 'font-black' : 'text-[#a7f3d0] font-bold'}>
                          {part.slice(2, -2)}
                        </strong>
                      ) : (
                        <React.Fragment key={idx}>{part}</React.Fragment>
                      )
                    )}
                  </div>
                  {m.action && (
                    <button
                      onClick={() => runAction(m.action!)}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#6ee7b7]/40 bg-[#6ee7b7]/[0.14] px-3 py-1 text-[11px] font-mono font-bold text-[#a7f3d0] hover:bg-[#6ee7b7]/25 transition"
                    >
                      {m.action.label} <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Quick starter chips */}
            {messages.length <= 2 && (
              <div className="flex flex-wrap gap-1.5 px-3.5 pb-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/15 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-[#06111a] p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={state.lang === 'hi' ? 'Apna sawaal likho...' : 'Ask about DSA, roadmaps...'}
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#6ee7b7]/60"
              />
              <button
                type="submit"
                aria-label="Send Message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#e6f7f2] to-[#d6edf7] text-[#08202c] hover:brightness-105 transition"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>,
    document.body
  );
};

export default ZeyloqChatbot;
