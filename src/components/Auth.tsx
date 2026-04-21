import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { 
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { UserProfile, DEFAULT_PREFERENCES } from '../types';
import { motion } from 'motion/react';
import { Fingerprint, LogIn } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (profile: UserProfile) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile already exists
      const profileDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (profileDoc.exists()) {
        const existingProfile = profileDoc.data() as UserProfile;
        onAuthSuccess(existingProfile);
      } else {
        // Create new profile from Google info
        const newProfile: UserProfile = {
          name: user.displayName || 'Learner',
          preferences: DEFAULT_PREFERENCES,
          createdAt: serverTimestamp()
        };
        
        await setDoc(doc(db, 'users', user.uid), newProfile);
        onAuthSuccess(newProfile);
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      if (err.code === 'auth/popup-blocked') {
        setError('The sign-in popup was blocked. Please allow popups for this site.');
      } else if (err.code === 'auth/cancelled-popup-request' || err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, no need for a big error
      } else {
        setError(err.message || 'Failed to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-[#FDFBF7]">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm p-12 bg-white rounded-[40px] shadow-2xl border border-black/5 text-center"
      >
        <div className="flex flex-col items-center mb-12">
          <div className="p-5 bg-[#74B9FF] rounded-3xl shadow-lg shadow-[#74B9FF]/30 mb-8 transform hover:rotate-6 transition-transform cursor-default">
            <Fingerprint className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-dyslexic font-black text-[#2D3436] tracking-tight">LexiFocus</h1>
          <p className="text-[11px] font-black text-[#636E72] uppercase tracking-[0.3em] mt-5 opacity-40 leading-relaxed">
            Personal Study<br/>Workspace
          </p>
        </div>

        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#636E72]">Ready to focus?</p>
            <p className="text-xs text-[#B2BEC3] leading-relaxed">Sign in with your Google account to sync your reading preferences and notes.</p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl animate-shake">
              <p className="text-red-500 text-[11px] font-black leading-relaxed">{error}</p>
            </div>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full group flex items-center justify-center gap-4 py-5 bg-white border-2 border-[#EDF2F7] text-[#2D3436] font-black rounded-2xl hover:border-[#74B9FF] hover:bg-[#F8FAFC] transition-all transform active:scale-95 disabled:opacity-50 shadow-sm"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-[#74B9FF]/30 border-t-[#74B9FF] rounded-full animate-spin" />
                <span className="text-xs tracking-widest uppercase opacity-40">Connecting...</span>
              </div>
            ) : (
              <>
                <img 
                  src="https://www.gstatic.com/firebase/birdseed/google_g_logo.svg" 
                  alt="Google" 
                  className="w-5 h-5"
                  referrerPolicy="no-referrer"
                />
                <span className="text-sm tracking-tight">Continue with Google</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-[#F1F3F5]">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#B2BEC3] leading-relaxed opacity-60">
            Secure connection via Firebase
          </p>
        </div>
      </motion.div>
    </div>
  );
}




