
import React from 'react';
import { Grid } from 'lucide-react';
import { HUBS, type HubId } from '../core/hubs';

interface MobileBottomNavProps {
  activeHub: HubId;
  viewMode: 'scroll' | 'single' | 'tunnel';
  onJump: (id: HubId) => void;
  onOpenAll: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeHub,
  viewMode,
  onJump,
  onOpenAll,
}) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="no-print fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#04060a]/95 backdrop-blur-2xl md:hidden"
    >
      <div className="scrollbar-none flex items-center gap-2 overflow-x-auto px-3 py-2">

        {HUBS.map((hub) => {
          const isActive =
            activeHub === hub.id && viewMode !== 'tunnel';

          return (
            <button
              key={hub.id}
              type="button"
              onClick={() => onJump(hub.id)}
              aria-label={`Open ${hub.title}`}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-[64px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 transition-all ${
                isActive
                  ? 'border border-[#4aff8a]/40 bg-[#4aff8a]/10 text-[#4aff8a]'
                  : 'border border-transparent text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className="font-mono text-[10px] font-bold"
                style={{ color: isActive ? hub.accent : undefined }}
              >
                {hub.num}
              </span>

              <span className="max-w-[70px] truncate text-[10px] font-semibold">
                {hub.title}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenAll}
          aria-label="Open all hubs"
          aria-current={viewMode === 'tunnel' ? 'page' : undefined}
          className={`flex min-w-[64px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2 transition-all ${
            viewMode === 'tunnel'
              ? 'border-[#b16dff]/50 bg-[#b16dff]/15 text-white'
              : 'border-white/10 text-white/65 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Grid className="h-4 w-4" />
          <span className="text-[10px] font-semibold">
            All Hubs
          </span>
        </button>

      </div>
    </nav>
  );
};

export default MobileBottomNav;
