import React from 'react';
import { Home, GitBranch, Swords, Briefcase, LayoutGrid } from 'lucide-react';
import type { HubId } from '../core/hubs';

interface MobileBottomNavProps {
  activeHub: HubId;
  viewMode: 'scroll' | 'single' | 'tunnel';
  onJump: (id: HubId) => void;
  onOpenAll: () => void;
}

const ITEMS: { id: HubId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'command', label: 'Home', Icon: Home },
  { id: 'roadmaps', label: 'Map', Icon: GitBranch },
  { id: 'arena', label: 'DSA', Icon: Swords },
  { id: 'radar', label: 'Jobs', Icon: Briefcase }
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeHub,
  viewMode,
  onJump,
  onOpenAll
}) => {
  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t-2 border-slate-700 bg-[#06111b] px-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_28px_rgba(0,0,0,0.75)]"
    >
      <div className="grid grid-cols-5 gap-1.5">
        {ITEMS.map(({ id, label, Icon }) => {
          const isAct = viewMode !== 'tunnel' && activeHub === id;
          return (
            <button
              key={id}
              onClick={() => onJump(id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition ${
                isAct
                  ? 'bg-[#f1f7fb] text-[#0f354b]'
                  : 'bg-[#0c1d2c] text-white hover:bg-[#142d42]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-bold tracking-wide leading-none">
                {label}
              </span>
            </button>
          );
        })}

        <button
          onClick={onOpenAll}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition ${
            viewMode === 'tunnel'
              ? 'bg-[#f1f7fb] text-[#0f354b]'
              : 'bg-[#0c1d2c] text-white hover:bg-[#142d42]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          <span className="text-[11px] font-bold tracking-wide leading-none">
            All 10
          </span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
