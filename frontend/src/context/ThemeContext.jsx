import { createContext, useContext, useEffect, useState } from 'react';
import { profileApi } from '../services/api';
import { useAuth } from './AuthContext';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const { user, preferences, setPreferences } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('notenest_theme') || 'light');

  useEffect(() => {
    if (preferences?.theme) {
      setTheme(preferences.theme);
    }
  }, [preferences?.theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('notenest_theme', theme);
  }, [theme]);

  const toggleTheme = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      try {
        const res = await profileApi.updatePreferences({ theme: next });
        setPreferences(res.preferences);
      } catch {
        // Ignore network error on theme sync; local theme already updated
      }
    }
  };

  const setSpecificTheme = async (nextTheme) => {
    const safe = nextTheme === 'dark' ? 'dark' : 'light';
    setTheme(safe);
    if (user) {
      try {
        const res = await profileApi.updatePreferences({ theme: safe });
        setPreferences(res.preferences);
      } catch {
        // Ignore
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setSpecificTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
