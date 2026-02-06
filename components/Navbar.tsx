
import React from 'react';
import { AppTab } from '../types';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: AppTab.DICTATION, icon: 'mic_external_on', label: 'Dictado' },
    { id: AppTab.HISTORY, icon: 'history', label: 'Historial' },
    { id: 'spacer', icon: '', label: '' },
    { id: AppTab.AWARDS, icon: 'workspace_premium', label: 'Premios' },
    { id: AppTab.PROFILE, icon: 'face', label: 'Perfil' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-transparent pointer-events-none px-6 pb-10">
      <div className="max-w-md mx-auto relative h-20 bg-white/90 backdrop-blur-2xl border-2 border-white rounded-5xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-around px-2 pointer-events-auto">
        {tabs.map((tab, idx) => {
          if (tab.id === 'spacer') return <div key={idx} className="w-16"></div>;

          const isActive = activeTab === tab.id;
          return (
            <button 
              key={tab.id}
              onClick={() => onTabChange(tab.id as AppTab)}
              className={`flex flex-col items-center justify-center w-16 gap-1 transition-colors ${isActive ? 'text-primary' : 'text-slate-400'}`}
            >
              <span 
                className={`material-symbols-outlined text-3xl`}
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "''" }}
              >
                {tab.icon}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
      
      {/* Home Indicator Placeholder */}
      <div className="mt-4 flex justify-center w-full">
        <div className="w-32 h-1.5 bg-slate-900/10 rounded-full"></div>
      </div>
    </div>
  );
};

export default Navbar;
