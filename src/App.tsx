import React, { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile, UserPreferences, DEFAULT_PREFERENCES } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          // New user setup handled in Auth component or here as fallback
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const updatePreferences = async (newPrefs: Partial<UserPreferences>) => {
    if (!user || !profile) return;
    const updatedProfile = {
      ...profile,
      preferences: { ...profile.preferences, ...newPrefs }
    };
    setProfile(updatedProfile);
    await setDoc(doc(db, 'users', user.uid), updatedProfile);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#f5f7f9]">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-2xl font-dyslexic text-[#6c5ce7]"
        >
          LexiFocus
        </motion.div>
      </div>
    );
  }

  const currentTheme = profile?.preferences.theme || 'calm';

  return (
    <div className={cn(
      "min-h-screen transition-all duration-500",
      `theme-${currentTheme}`
    )}>
      <AnimatePresence mode="wait">
        {!user ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Auth onAuthSuccess={(p) => setProfile(p)} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {profile && (
              <Dashboard 
                user={user} 
                profile={profile} 
                onUpdatePrefs={updatePreferences} 
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
