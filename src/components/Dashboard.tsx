import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { UserProfile, UserPreferences } from '../types';
import Reader from './Reader';
import Settings from './Settings';
import NoteList from './NoteList';
import StudyLab from './StudyLab';
import { auth } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Settings as SettingsIcon, 
  BookMarked, 
  LayoutDashboard,
  Zap,
  Brain,
  LogOut,
  Moon,
  Sun
} from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardProps {
  user: User;
  profile: UserProfile;
  onUpdatePrefs: (prefs: Partial<UserPreferences>) => void;
}

type Tab = 'reader' | 'notes' | 'lab' | 'settings';

export default function Dashboard({ user, profile, onUpdatePrefs }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('reader');

  const tabs = [
    { id: 'reader', icon: BookOpen, label: 'Reading Tool' },
    { id: 'notes', icon: BookMarked, label: 'My Notes' },
    { id: 'lab', icon: Zap, label: 'AI Study Lab' },
    { id: 'settings', icon: SettingsIcon, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col p-6 md:p-8">
      {/* Header Navigation */}
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#74B9FF] rounded-xl flex items-center justify-center shadow-lg shadow-[#74B9FF]/20">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-inherit font-dyslexic">LexiFocus</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold opacity-80">Welcome back, {profile.name}</span>
            <span className="text-[10px] uppercase font-bold opacity-40 tracking-widest leading-none">Pro Study Mode</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white border-2 border-white shadow-sm flex items-center justify-center font-bold text-[#74B9FF] overflow-hidden">
            {profile.name.charAt(0)}
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="p-2.5 rounded-xl bg-red-400/10 text-red-500 hover:bg-red-400/20 transition-all"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="grid grid-cols-12 gap-8 flex-grow h-full min-h-[600px]">
        
        {/* Left Pane: Primary Workspace */}
        <section className="col-span-12 lg:col-span-8 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-grow flex flex-col min-h-0"
            >
              {activeTab === 'reader' && <Reader preferences={profile.preferences} userId={user.uid} />}
              {activeTab === 'notes' && <NoteList userId={user.uid} preferences={profile.preferences} />}
              {activeTab === 'lab' && <StudyLab preferences={profile.preferences} />}
              {activeTab === 'settings' && <Settings preferences={profile.preferences} onUpdate={onUpdatePrefs} />}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Right Pane: Navigation & Tools */}
        <aside className="col-span-12 lg:col-span-4 space-y-6 flex flex-col h-full">
          
          {/* Navigation Card */}
          <div className="bg-white rounded-[32px] p-6 border border-[#EDF2F7] shadow-sm">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-black text-[#74B9FF] mb-6 flex items-center">
              <span className="w-1.5 h-1.5 bg-[#74B9FF] rounded-full mr-2"></span>
              Application Controls
            </h3>
            
            <div className="space-y-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all duration-300 transform active:scale-95",
                    activeTab === tab.id 
                      ? "bg-[#74B9FF] text-white shadow-xl shadow-[#74B9FF]/30" 
                      : "bg-[#F1F3F5] text-[#636E72] hover:bg-[#E1E8ED]"
                  )}
                >
                  <tab.icon size={20} />
                  <span className="text-sm">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Deep Work Widget (Neuro-Inclusive Timer) */}
          <div className="bg-[#1E272E] rounded-[32px] p-8 text-white flex-grow flex flex-col justify-between shadow-2xl shadow-black/20">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#74B9FF] mb-4">Focus Flow Timer</h3>
              <div className="flex items-end space-x-2 mb-6">
                <span className="text-5xl font-mono leading-none tracking-tighter">25:00</span>
                <span className="text-xs text-[#74B9FF] font-bold mb-1 opacity-80 uppercase">Study</span>
              </div>
              <div className="w-full bg-[#34495E] h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1500, ease: "linear" }}
                  className="bg-[#74B9FF] h-full"
                />
              </div>
            </div>
            
            <button className="w-full mt-8 py-4 bg-[#74B9FF] rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-[#74B9FF]/20 hover:scale-[1.02] active:scale-95 transition-all">
              Start Focus Session
            </button>
          </div>

          {/* Status Bar */}
          <div className="px-5 py-4 bg-white/40 border border-[#EDF2F7] rounded-3xl flex items-center justify-between backdrop-blur-sm">
            <div className="flex items-center text-[10px] font-bold text-[#636E72] uppercase tracking-[0.1em]">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2 shadow-[0_0_8px_rgba(34,197,94,0.5)] animate-pulse" />
              Prefs Synced
            </div>
            <div className="text-[10px] font-bold text-[#74B9FF] uppercase tracking-widest">
              Version 1.0.4
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

