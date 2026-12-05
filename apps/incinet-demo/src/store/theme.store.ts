import { create } from 'zustand';

export type Theme = 'dark' | 'light';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

function applyThemeToDocument(theme: Theme) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
      theme: 'dark', // Dark mode by default

      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          applyThemeToDocument(next);
          return { theme: next };
        }),

      setTheme: (theme: Theme) => {
        applyThemeToDocument(theme);
        set({ theme });
      },
}));

applyThemeToDocument('dark');
