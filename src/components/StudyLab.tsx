import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Brain, 
  Timer, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  MessageSquare,
  Play,
  Pause,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { UserPreferences } from '../types';
import { cn } from '../lib/utils';

interface StudyLabProps {
  preferences: UserPreferences;
}

interface Card {
  id: string;
  title: string;
  content: string;
}

export default function StudyLab({ preferences }: StudyLabProps) {
  const [activeTool, setActiveTool] = useState<'cards' | 'tutor' | 'timer'>('cards');
  
  // AI Tutor State
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: "Hello! I'm your AI Study Tutor. Paste a concept or question here, and I'll help you break it down simply." }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  
  // Micro-cards State
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [cardSourceText, setCardSourceText] = useState('');
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  
  // Visual Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');

  const ai = React.useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' }), []);

  if (!process.env.GEMINI_API_KEY) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center bg-[#FDFBF7] rounded-[32px] border border-red-100">
        <Brain className="text-red-400 mb-6" size={48} />
        <h2 className="text-xl font-black text-[#2D3436] mb-4">AI Features Offline</h2>
        <p className="text-sm text-[#636E72] max-w-sm leading-relaxed mb-8">
          The AI Study Lab requires a Gemini API key to function. Please ensure your environment is correctly configured.
        </p>
      </div>
    );
  }

  // Timer Logic
  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
      setIsActive(false);
      // Play sound or notify
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: userMsg }] }],
        config: {
          systemInstruction: "You are a friendly, neuro-inclusive AI tutor for students with ADHD and Dyslexia. Use simple language, short sentences, and bullet points. Focus on being encouraging and breaking complex topics into small, understandable pieces."
        }
      });
      setMessages(prev => [...prev, { role: 'ai', text: response.text || "I'm sorry, I couldn't process that. Could you try again?" }]);
    } catch (err: any) {
      console.error("AI Tutor Error:", err);
      setMessages(prev => [...prev, { role: 'ai', text: `Connection error: ${err.message || "Please try again later."}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateMicroCards = async () => {
    if (!cardSourceText.trim() || isGeneratingCards) return;
    setIsGeneratingCards(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: `Break this text into 3-5 very simple, short "micro-learning cards". Each card should have a short title and 1-2 sentences. Return ONLY a JSON array of objects with "title" and "content" fields. Text: ${cardSourceText}` }] }],
        config: {
          responseMimeType: "application/json"
        }
      });
      
      const parsed = JSON.parse(response.text || '[]');
      const newCards = parsed.map((c: any, i: number) => ({ ...c, id: `card-${i}` }));
      setCards(newCards);
      setCurrentCardIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCards(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFBF7] rounded-[32px] overflow-hidden border border-[#EDF2F7]">
      {/* Tool Navigation */}
      <div className="flex p-2 bg-[#F1F3F5] m-4 rounded-2xl">
        {[
          { id: 'tutor', icon: Brain, label: 'AI Tutor' },
          { id: 'cards', icon: Zap, label: 'Micro-Learning' },
          { id: 'timer', icon: Timer, label: 'Visual Timer' },
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id as any)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all",
              activeTool === tool.id 
                ? "bg-white text-[#74B9FF] shadow-sm" 
                : "text-[#636E72] hover:text-[#2D3436]"
            )}
          >
            <tool.icon size={16} />
            <span className="hidden sm:inline">{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-grow p-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTool === 'tutor' && (
            <motion.div
              key="tutor"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full max-w-2xl mx-auto"
            >
              <div className="flex-grow space-y-4 mb-4">
                {messages.map((m, i) => (
                  <div key={i} className={cn(
                    "p-4 rounded-3xl max-w-[85%] text-sm leading-relaxed",
                    m.role === 'user' 
                      ? "bg-[#74B9FF] text-white self-end ml-auto rounded-br-lg" 
                      : "bg-[#EDF2F7] text-[#2D3436] self-start rounded-bl-lg font-dyslexic"
                  )}>
                    {m.text}
                  </div>
                ))}
                {isTyping && (
                  <div className="bg-[#EDF2F7] p-4 rounded-3xl rounded-bl-lg animate-pulse text-xs font-bold text-[#636E72] w-fit">
                    AI Tutor is thinking...
                  </div>
                )}
              </div>
              <form onSubmit={handleTutorSubmit} className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about your studies..."
                  className="w-full p-5 pr-14 bg-white rounded-2xl border border-[#EDF2F7] outline-none focus:border-[#74B9FF] font-medium transition-all"
                />
                <button 
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-[#74B9FF] text-white rounded-xl shadow-lg hover:bg-[#5da8f5] transition-colors"
                >
                  <MessageSquare size={18} />
                </button>
              </form>
            </motion.div>
          )}

          {activeTool === 'cards' && (
            <motion.div
              key="cards"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col h-full max-w-xl mx-auto items-center justify-center text-center space-y-8"
            >
              {cards.length === 0 ? (
                <div className="card-geometric p-8 space-y-6 w-full">
                  <div className="w-16 h-16 bg-[#74B9FF]/10 rounded-3xl flex items-center justify-center mx-auto mb-2">
                    <Sparkles className="text-[#74B9FF]" size={32} />
                  </div>
                  <h2 className="text-xl font-dyslexic font-black text-[#2D3436]">Break Down Your Reading</h2>
                  <p className="text-sm text-[#636E72] leading-relaxed">Paste a paragraph below, and I'll turn it into small, easy-to-read learning cards.</p>
                  <textarea
                    value={cardSourceText}
                    onChange={(e) => setCardSourceText(e.target.value)}
                    placeholder="Paste text here..."
                    className="w-full h-32 p-4 rounded-2xl bg-[#F8FAFC] border border-[#EDF2F7] outline-none text-sm font-medium focus:border-[#74B9FF] transition-all resize-none"
                  />
                  <button 
                    onClick={generateMicroCards}
                    disabled={isGeneratingCards || !cardSourceText.trim()}
                    className="w-full py-4 bg-[#74B9FF] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#5da8f5] transition-all disabled:opacity-50"
                  >
                    {isGeneratingCards ? "Analyzing Text..." : "Generate Cards"}
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-8">
                  <div className="relative group">
                    <motion.div
                      key={currentCardIndex}
                      initial={{ rotateY: 90, opacity: 0 }}
                      animate={{ rotateY: 0, opacity: 1 }}
                      className="card-geometric p-12 min-h-[300px] flex flex-col justify-center items-center shadow-2xl shadow-[#74B9FF]/10"
                    >
                      <span className="absolute top-6 left-6 text-[10px] font-black text-[#B2BEC3] uppercase tracking-[0.2em]">Card {currentCardIndex + 1} of {cards.length}</span>
                      <h3 className="text-2xl font-dyslexic font-black text-[#2D3436] mb-6">{cards[currentCardIndex].title}</h3>
                      <p className="text-lg leading-relaxed text-[#636E72] font-medium">{cards[currentCardIndex].content}</p>
                    </motion.div>
                    
                    <button 
                      onClick={() => setCurrentCardIndex(prev => Math.max(0, prev - 1))}
                      disabled={currentCardIndex === 0}
                      className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 p-3 bg-white border border-[#EDF2F7] rounded-full text-[#636E72] hover:text-[#74B9FF] transition-all shadow-lg disabled:opacity-30"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button 
                      onClick={() => setCurrentCardIndex(prev => Math.min(cards.length - 1, prev + 1))}
                      disabled={currentCardIndex === cards.length - 1}
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 p-3 bg-white border border-[#EDF2F7] rounded-full text-[#636E72] hover:text-[#74B9FF] transition-all shadow-lg disabled:opacity-30"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </div>

                  <button 
                    onClick={() => setCards([])}
                    className="text-[10px] font-black uppercase text-[#B2BEC3] hover:text-[#74B9FF] tracking-widest transition-colors flex items-center gap-2 mx-auto"
                  >
                    <RotateCcw size={12} /> Clear and Start Over
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTool === 'timer' && (
            <motion.div
              key="timer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col h-full items-center justify-center max-w-sm mx-auto"
            >
              <div className="relative w-72 h-72 mb-12">
                {/* SVG Radial Progress */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="144"
                    cy="144"
                    r="130"
                    stroke="#EDF2F7"
                    strokeWidth="12"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="144"
                    cy="144"
                    r="130"
                    stroke="#74B9FF"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray="816"
                    strokeDashoffset={816 - (816 * (timeLeft / (25 * 60)))}
                    strokeLinecap="round"
                    transition={{ duration: 1, ease: "linear" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-6xl font-mono font-black text-[#2D3436] tracking-tighter">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#74B9FF] mt-2">
                    {timerMode === 'work' ? 'Focus Mode' : 'Take a Break'}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => setIsActive(!isActive)}
                  className={cn(
                    "flex-1 py-5 rounded-2xl flex items-center justify-center gap-2 font-black uppercase tracking-widest text-xs transition-all",
                    isActive ? "bg-[#FF7675] text-white" : "bg-[#74B9FF] text-white shadow-xl shadow-[#74B9FF]/20"
                  )}
                >
                  {isActive ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start Focus</>}
                </button>
                <button 
                  onClick={() => { setIsActive(false); setTimeLeft(25 * 60); }}
                  className="p-5 bg-[#F1F3F5] text-[#636E72] rounded-2xl hover:bg-[#E1E8ED] transition-all"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
              
              <div className="mt-8 flex gap-2">
                <button 
                  onClick={() => { setTimeLeft(25 * 60); setTimerMode('work'); }}
                  className={cn("px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all", timerMode === 'work' ? "bg-[#74B9FF] text-white" : "bg-[#EDF2F7] text-[#636E72]")}
                >
                  Focus (25m)
                </button>
                <button 
                  onClick={() => { setTimeLeft(5 * 60); setTimerMode('break'); }}
                  className={cn("px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all", timerMode === 'break' ? "bg-[#74B9FF] text-white" : "bg-[#EDF2F7] text-[#636E72]")}
                >
                  Break (5m)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
