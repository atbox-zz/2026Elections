import React from 'react';
import { LayoutDashboard, Map as MapIcon, Table, Sliders, Landmark } from 'lucide-react';
import { SystemMode } from '../types/election';

export type TabType = 'overview' | 'map' | 'table' | 'simulator' | 'council';

interface MobileBottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  systemMode?: SystemMode;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onChangeTab,
  systemMode = 'forecast'
}) => {
  const isLive = systemMode === 'live_sim';
  const tabs = [
    { id: 'overview' as TabType, label: isLive ? '即時開票' : '選情預估', icon: LayoutDashboard },
    { id: 'map' as TabType, label: '互動地圖', icon: MapIcon },
    { id: 'table' as TabType, label: isLive ? '各區計票' : '各區預估', icon: Table },
    { id: 'simulator' as TabType, label: '戰術兵推', icon: Sliders },
    { id: 'council' as TabType, label: '議員・里長', icon: Landmark }
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 pb-safe">
      <div className="grid grid-cols-5 items-center h-14 px-1 max-w-md mx-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors relative ${
                isActive ? 'text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-sky-400" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
