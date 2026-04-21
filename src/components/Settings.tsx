import React from 'react';
import { UserPreferences, Theme, FontSize, FontFamily, LineSpacing } from '../types';
import { cn } from '../lib/utils';
import { 
  Type, 
  Palette, 
  AlignLeft, 
  Speaker, 
  ToggleRight, 
  ToggleLeft,
  Check
} from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsProps {
  preferences: UserPreferences;
  onUpdate: (prefs: Partial<UserPreferences>) => void;
}

export default function Settings({ preferences, onUpdate }: SettingsProps) {
  const themes: { id: Theme; label: string; bg: string }[] = [
    { id: 'calm', label: 'Lumina White', bg: 'bg-[#FDFBF7]' },
    { id: 'warm', label: 'Warm Paper', bg: 'bg-[#fff9f0]' },
    { id: 'cream', label: 'Creamy Pastel', bg: 'bg-[#F5F5DC]' },
    { id: 'light-blue', label: 'Soft Sky', bg: 'bg-[#E3F2FD]' },
    { id: 'pastel-pink', label: 'Rose Petal', bg: 'bg-[#FCE4EC]' },
    { id: 'midnight', label: 'Deep Focus', bg: 'bg-[#1E272E]' },
    { id: 'high-contrast', label: 'High Contrast', bg: 'bg-white' },
  ];

  const fontSizes: { id: FontSize; label: string }[] = [
    { id: 'base', label: 'Normal' },
    { id: 'lg', label: 'Focused' },
    { id: 'xl', label: 'Large' },
    { id: '2xl', label: 'Immersive' },
  ];

  const fontFamilies: { id: FontFamily; label: string; description: string }[] = [
    { id: 'sans', label: 'Standard Sans', description: 'Clean geometry' },
    { id: 'serif', label: 'Classic Serif', description: 'Formal structure' },
    { id: 'dyslexic', label: 'Lexend', description: 'Neuro-optimized' },
    { id: 'arial', label: 'Arial', description: 'Clean Sans-Serif' },
    { id: 'verdana', label: 'Verdana', description: 'Wide & Clean' },
    { id: 'open-dyslexic', label: 'OpenDyslexic', description: 'Weighted font' },
  ];

  return (
    <div className="max-w-4xl mx-auto h-full overflow-y-auto pr-4 custom-scrollbar">
      <div className="mb-10">
        <h2 className="text-3xl font-bold mb-2 tracking-tight">Interface Configuration</h2>
        <p className="text-sm text-[#636E72] font-medium uppercase tracking-widest opacity-60">Personalize Your Neural Workspace</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: Visuals */}
        <section className="bg-white rounded-[32px] p-8 border border-[#EDF2F7] shadow-sm space-y-8">
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#74B9FF] mb-6 flex items-center">
              <span className="w-1.5 h-1.5 bg-[#74B9FF] rounded-full mr-2"></span>
              Visual Palette
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdate({ theme: t.id })}
                  className={cn(
                    "flex flex-col p-3 rounded-2xl border-2 transition-all text-left",
                    preferences.theme === t.id ? "border-[#74B9FF] bg-[#F1F9FF]" : "border-[#EDF2F7] hover:border-[#74B9FF]/30"
                  )}
                >
                  <div className={cn("w-full h-8 rounded-lg mb-2 shadow-inner", t.bg, t.id === 'high-contrast' && "border border-[#EDF2F7]")} />
                  <span className="text-[11px] font-bold text-[#636E72]">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#74B9FF] mb-6 flex items-center">
              <span className="w-1.5 h-1.5 bg-[#74B9FF] rounded-full mr-2"></span>
              Focus Intensity
            </h3>
            <div className="flex bg-[#F1F3F5] rounded-xl p-1">
              <button 
                onClick={() => onUpdate({ distractionFreeMode: true })}
                className={cn(
                  "flex-1 py-3 rounded-lg text-xs font-bold transition-all",
                  preferences.distractionFreeMode ? "bg-white shadow-sm text-[#2D3436]" : "text-[#636E72]"
                )}
              >
                Focused
              </button>
              <button 
                onClick={() => onUpdate({ distractionFreeMode: false })}
                className={cn(
                  "flex-1 py-3 rounded-lg text-xs font-bold transition-all",
                  !preferences.distractionFreeMode ? "bg-white shadow-sm text-[#2D3436]" : "text-[#636E72]"
                )}
              >
                Standard
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Typography & Speech */}
        <div className="space-y-6">
          <section className="bg-white rounded-[32px] p-8 border border-[#EDF2F7] shadow-sm">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#74B9FF] mb-6 flex items-center">
              <span className="w-1.5 h-1.5 bg-[#74B9FF] rounded-full mr-2"></span>
              Typography
            </h3>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-2">
                {fontFamilies.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onUpdate({ fontFamily: f.id })}
                    className={cn(
                      "py-3 rounded-xl text-xs font-bold transition-all border-2",
                      preferences.fontFamily === f.id ? "border-[#74B9FF] text-[#74B9FF] bg-[#F1F9FF]" : "border-[#F1F3F5] text-[#636E72]"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] uppercase font-bold text-[#B2BEC3] tracking-[0.2em] block">Display Size</label>
                <div className="grid grid-cols-4 gap-2">
                  {fontSizes.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onUpdate({ fontSize: s.id })}
                      className={cn(
                        "py-2 rounded-lg text-[10px] font-black transition-all",
                        preferences.fontSize === s.id ? "bg-[#74B9FF] text-white" : "bg-[#F1F3F5] text-[#636E72]"
                      )}
                    >
                      {s.id.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-[32px] p-8 border border-[#EDF2F7] shadow-sm">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-[#74B9FF] mb-6 flex items-center">
              <span className="w-1.5 h-1.5 bg-[#74B9FF] rounded-full mr-2"></span>
              Audio Synthesis
            </h3>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-[#B2BEC3] uppercase tracking-widest">
                    <span>Speed</span>
                    <span className="text-[#74B9FF]">{preferences.ttsRate}x</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="3" step="0.1"
                    value={preferences.ttsRate}
                    onChange={(e) => onUpdate({ ttsRate: parseFloat(e.target.value) })}
                    className="w-full accent-[#74B9FF]"
                  />
                </div>
                <div className="space-y-2">
                   <div className="flex justify-between items-center text-[10px] font-bold text-[#B2BEC3] uppercase tracking-widest">
                    <span>Pitch</span>
                    <span className="text-[#74B9FF]">{preferences.ttsPitch}</span>
                  </div>
                  <input 
                    type="range" min="0" max="2" step="0.1"
                    value={preferences.ttsPitch}
                    onChange={(e) => onUpdate({ ttsPitch: parseFloat(e.target.value) })}
                    className="w-full accent-[#74B9FF]"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

