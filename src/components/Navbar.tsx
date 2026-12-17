import React from 'react';
import { Home, BookOpen, Languages, Bot, UserCheck } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const navItems = [
    { id: 'home', label: 'ទំព័រដើម', icon: Home },
    { id: 'learn', label: 'រៀន', icon: BookOpen },
    { id: 'translate', label: 'បកប្រែ', icon: Languages },
    { id: 'ai', label: 'AI គ្រូ', icon: Bot },
    { id: 'profile', label: 'គណនី', icon: UserCheck },
  ];

  return (
    <nav aria-label="Main Navigation" className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-lg max-w-md mx-auto">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                isActive ? 'text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className={`p-1 rounded-full ${isActive ? 'bg-blue-50 text-blue-700' : ''}`}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className="text-[11px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
