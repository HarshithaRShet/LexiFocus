import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { Note, UserPreferences } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { BookMarked, Trash2, ChevronRight, Clock, Search } from 'lucide-react';
import { cn } from '../lib/utils';

interface NoteListProps {
  userId: string;
  preferences: UserPreferences;
}

export default function NoteList({ userId, preferences }: NoteListProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'notes'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Note[];
      setNotes(notesData);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  const handleDelete = async (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      await deleteDoc(doc(db, 'notes', noteId));
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h2 className="text-3xl font-dyslexic font-bold mb-2">My Saved Notes</h2>
          <p className="opacity-60">Review and manage your study materials.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
          <input 
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-6 py-3 rounded-2xl bg-black/5 border border-black/5 outline-none focus:border-[#6c5ce7] transition-all w-full md:w-64"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 opacity-30">
          <div className="w-12 h-12 border-4 border-[#6c5ce7] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-bold">Loading your library...</p>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center opacity-30">
          <BookMarked size={80} strokeWidth={1} className="mb-6" />
          <p className="text-2xl font-medium">No notes found</p>
          <p className="mt-2 text-sm">Save some text from the Reading Tool to see them here.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-white/5 border border-black/5 rounded-3xl p-6 hover:bg-white/10 transition-all cursor-pointer overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-12">
                    <h3 className="text-xl font-bold mb-3 group-hover:text-[#6c5ce7] transition-colors">{note.title}</h3>
                    <p className="text-sm opacity-50 line-clamp-2 leading-relaxed font-sans">{note.content}</p>
                    
                    <div className="flex items-center gap-4 mt-6 text-[10px] uppercase tracking-widest font-bold opacity-40">
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} />
                        {note.createdAt?.toDate().toLocaleDateString() || 'Just now'}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ChevronRight size={12} />
                        {Math.ceil(note.content.split(/\s+/).length / 200)} min read
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={(e) => handleDelete(e, note.id)}
                    className="p-3 text-red-400 hover:bg-red-400/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="absolute right-6 bottom-6 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                  <div className="bg-[#6c5ce7] text-white p-2 rounded-xl shadow-lg">
                    <ChevronRight size={16} />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
