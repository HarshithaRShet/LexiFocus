import React, { useState, useRef, useEffect } from 'react';
import { UserPreferences } from '../types';
import { cn } from '../lib/utils';
import { 
  Play, 
  Pause, 
  Square, 
  FileText, 
  Save, 
  Trash2, 
  Maximize2, 
  Minimize2,
  Volume2,
  ListRestart,
  Zap
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

interface ReaderProps {
  preferences: UserPreferences;
  userId: string;
}

export default function Reader({ preferences, userId }: ReaderProps) {
  const [text, setText] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const words = text.split(/\s+/);

  const handleSpeak = () => {
    if (!text) return;

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.resume();
      setIsReading(true);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = preferences.ttsRate;
    utterance.pitch = preferences.ttsPitch;
    
    // Attempt to find a high-quality voice
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Natural'));
    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIndex = event.charIndex;
        const textUpToChar = text.substring(0, charIndex);
        const currentWordIdx = textUpToChar.trim().split(/\s+/).length - 1;
        setCurrentWordIndex(currentWordIdx);
      }
    };

    utterance.onend = () => {
      setIsReading(false);
      setCurrentWordIndex(-1);
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsReading(true);
  };

  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsReading(false);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsReading(false);
    setCurrentWordIndex(-1);
  };

  const handleSave = async () => {
    if (!text) return;
    try {
      const title = text.slice(0, 30) + (text.length > 30 ? '...' : '');
      await addDoc(collection(db, 'notes'), {
        userId,
        title,
        content: text,
        createdAt: serverTimestamp()
      });
      alert('Note saved successfully!');
    } catch (err) {
      console.error('Error saving note:', err);
    }
  };

  const fontClass = {
    'sans': 'font-sans',
    'serif': 'font-serif',
    'dyslexic': 'font-dyslexic',
    'arial': 'font-arial',
    'verdana': 'font-verdana',
    'open-dyslexic': 'font-opendyslexic'
  }[preferences.fontFamily];
  
  const sizeClass = {
    'base': 'text-base',
    'lg': 'text-lg',
    'xl': 'text-xl',
    '2xl': 'text-2xl'
  }[preferences.fontSize];

  const spacingClass = {
    'relaxed': 'leading-relaxed',
    'loose': 'leading-loose',
    'extra-loose': 'leading-[2.5]'
  }[preferences.lineSpacing];

  return (
    <div className={cn(
      "flex-grow flex flex-col min-h-0",
      isFullscreen ? "fixed inset-0 z-[100] p-8 bg-inherit" : "relative h-full"
    )}>
      <div className="card-geometric flex flex-col flex-grow">
        {/* Reader Header */}
        <div className="px-8 py-5 border-b border-[#F1F3F5] flex justify-between items-center bg-[#FAFCFF]/50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-[#74B9FF] rounded-full animate-pulse" />
            <h2 className="text-[10px] uppercase tracking-[0.2em] font-black text-[#74B9FF]">Study Document</h2>
          </div>
          <div className="flex space-x-2">
            <span className="px-3 py-1 bg-[#E3F2FD] text-[#0077CC] rounded-full text-[10px] font-bold uppercase tracking-wider">
              {isReading ? "Active Focus" : "Ready"}
            </span>
            <span className="px-3 py-1 bg-white border border-[#E1E8ED] text-[#636E72] rounded-full text-[10px] font-bold uppercase tracking-wider">
              {Math.max(1, Math.ceil(words.length / 200))} Min Read
            </span>
            {text.length > 50 && (
              <button 
                onClick={() => {
                  // This is a placeholder since we handle lab transition in Dashboard
                  // But we can suggest using the Lab tab
                  alert("To generate micro-learning cards, copy this text and head over to the 'AI Study Lab' tab!");
                }}
                className="px-3 py-1 bg-[#74B9FF]/10 text-[#74B9FF] border border-[#74B9FF]/20 rounded-full text-[10px] font-black uppercase tracking-wider hover:bg-[#74B9FF]/20 transition-all flex items-center gap-1.5"
              >
                <Zap size={10} /> Extract Cards
              </button>
            )}
          </div>
        </div>
        
        {/* Reader Content Area */}
        <div className="flex-grow relative overflow-hidden group">
          <AnimatePresence>
            {isReading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-0 bg-transparent pointer-events-none px-12 py-10"
              >
                <div className={cn(fontClass, sizeClass, spacingClass, "text-transparent whitespace-pre-wrap select-none")}>
                  {words.map((word, i) => (
                    <span 
                      key={i} 
                      className={cn(
                        "transition-colors duration-200", 
                        i === currentWordIndex ? "bg-[#FFEAA7] text-[#2D3436] px-1 -mx-1 shadow-sm" : ""
                      )}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isReading}
            placeholder="Type or paste your study material here..."
            className={cn(
              "w-full h-full bg-transparent outline-none resize-none relative z-10 transition-all p-12",
              fontClass,
              sizeClass,
              spacingClass,
              isReading ? "opacity-30 cursor-default" : "opacity-100"
            )}
            style={{ 
              fontWeight: (preferences.fontFamily === 'dyslexic' || preferences.fontFamily === 'open-dyslexic') ? 500 : 400 
            }}
          />
          
          {!text && !isReading && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center opacity-20 pointer-events-none">
              <FileText size={80} strokeWidth={1} className="mx-auto mb-6 text-[#74B9FF]" />
              <p className="text-xl font-bold tracking-tight">Drop your thoughts here</p>
            </div>
          )}
        </div>

        {/* Floating Action Bar */}
        <div className="p-8 flex justify-center items-center space-x-4 bg-gradient-to-t from-white to-transparent">
          <div className="flex items-center gap-4 bg-white/80 backdrop-blur-md p-3 rounded-full border border-[#EDF2F7] shadow-xl">
            <button 
              onClick={isReading ? handlePause : handleSpeak}
              className="w-14 h-14 rounded-full bg-[#74B9FF] text-white flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              {isReading ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
            </button>
            
            <button onClick={handleStop} className="w-12 h-12 rounded-full bg-[#F1F3F5] text-[#2D3436] flex items-center justify-center hover:bg-[#E1E8ED] transition-all">
              <Square size={20} fill="currentColor" />
            </button>
            
            <div className="w-[1px] h-8 bg-[#EDF2F7]" />
            
            <button onClick={handleSave} className="w-12 h-12 rounded-full bg-[#F1F3F5] text-[#2D3436] flex items-center justify-center hover:bg-[#E1E8ED] transition-all">
              <Save size={20} />
            </button>
            
            <button onClick={() => setText('')} className="w-12 h-12 rounded-full bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 transition-all">
              <Trash2 size={20} />
            </button>

            <button 
              onClick={() => setIsFullscreen(!isFullscreen)} 
              className="w-12 h-12 rounded-full bg-white border border-[#EDF2F7] text-[#636E72] flex items-center justify-center hover:bg-[#F8F9FA] transition-all"
            >
              {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

