
import React from 'react';
import { Flag, Trophy, Archive, User } from 'lucide-react';
import { Role } from '../types';

interface LayoutProps {
  // Fix: children made optional to resolve TypeScript "missing children" error when using component in App.tsx
  children?: React.ReactNode;
  activeTab: 'RACES' | 'RANKING' | 'ARCHIVE' | 'PROFILE';
  onTabChange: (tab: 'RACES' | 'RANKING' | 'ARCHIVE' | 'PROFILE') => void;
  userRole: Role;
}

export default function Layout({ children, activeTab, onTabChange, userRole }: LayoutProps) {
  return (
    <div className="flex flex-col h-screen bg-[#0f1115] text-white font-sans">
      {/* Header */}
      <header className="bg-[#161a22] border-b border-[#2a3142] p-4 shadow-md z-10 sticky top-0">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tighter italic text-white">
            F1 TIPPSPIEL <span className="text-[#3b82f6]">2026</span>
          </h1>
          {userRole === 'ADMIN' && <span className="text-xs bg-[#3b82f6] text-white px-2 py-0.5 rounded font-bold">ADMIN</span>}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#161a22] border-t border-[#2a3142] shadow-lg z-20 pb-safe">
        <div className="flex justify-around items-center h-16 max-w-4xl mx-auto">
          <button 
            onClick={() => onTabChange('RACES')}
            className={`flex flex-col items-center justify-center w-full h-full ${activeTab === 'RACES' ? 'text-[#3b82f6]' : 'text-[#8a90a2] hover:text-[#b3b8c4]'}`}
          >
            <Flag size={20} />
            <span className="text-xs mt-1 font-medium">Rennen</span>
          </button>
          
          <button 
            onClick={() => onTabChange('RANKING')}
            className={`flex flex-col items-center justify-center w-full h-full ${activeTab === 'RANKING' ? 'text-[#3b82f6]' : 'text-[#8a90a2] hover:text-[#b3b8c4]'}`}
          >
            <Trophy size={20} />
            <span className="text-xs mt-1 font-medium">Ranking</span>
          </button>

          <button 
            onClick={() => onTabChange('ARCHIVE')}
            className={`flex flex-col items-center justify-center w-full h-full ${activeTab === 'ARCHIVE' ? 'text-[#3b82f6]' : 'text-[#8a90a2] hover:text-[#b3b8c4]'}`}
          >
            <Archive size={20} />
            <span className="text-xs mt-1 font-medium">Archiv</span>
          </button>

          <button 
            onClick={() => onTabChange('PROFILE')}
            className={`flex flex-col items-center justify-center w-full h-full ${activeTab === 'PROFILE' ? 'text-[#3b82f6]' : 'text-[#8a90a2] hover:text-[#b3b8c4]'}`}
          >
            <User size={20} />
            <span className="text-xs mt-1 font-medium">Profil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
