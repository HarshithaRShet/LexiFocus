export type Theme = 'calm' | 'midnight' | 'warm' | 'high-contrast' | 'cream' | 'light-blue' | 'pastel-pink';
export type FontSize = 'base' | 'lg' | 'xl' | '2xl';
export type FontFamily = 'sans' | 'serif' | 'dyslexic' | 'arial' | 'verdana' | 'open-dyslexic';
export type LineSpacing = 'relaxed' | 'loose' | 'extra-loose';

export interface UserPreferences {
  theme: Theme;
  fontSize: FontSize;
  fontFamily: FontFamily;
  lineSpacing: LineSpacing;
  ttsRate: number;
  ttsPitch: number;
  distractionFreeMode: boolean;
}

export interface UserProfile {
  name: string;
  preferences: UserPreferences;
  createdAt: any;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: any;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'calm',
  fontSize: 'lg',
  fontFamily: 'dyslexic',
  lineSpacing: 'relaxed',
  ttsRate: 1.0,
  ttsPitch: 1.0,
  distractionFreeMode: false
};
