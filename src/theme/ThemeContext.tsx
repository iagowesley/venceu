import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, Spacing, Radii, Typography, Motion } from './tokens';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: typeof Colors.light;
  statusColors: {
    success: string;
    successText: string;
    warning: string;
    warningText: string;
    error: string;
    errorText: string;
  };
  spacing: typeof Spacing;
  radii: typeof Radii;
  typography: typeof Typography;
  motion: typeof Motion;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  const isDark = useMemo(() => {
    if (mode === 'system') {
      return systemScheme === 'dark';
    }
    return mode === 'dark';
  }, [mode, systemScheme]);

  const colors = isDark ? Colors.dark : Colors.light;

  const statusColors = useMemo(
    () => ({
      success: Colors.success,
      successText: Colors.successText,
      warning: Colors.warning,
      warningText: Colors.warningText,
      error: Colors.error,
      errorText: Colors.errorText,
    }),
    []
  );

  const toggleTheme = () => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const value = useMemo(
    () => ({
      mode,
      isDark,
      colors,
      statusColors,
      spacing: Spacing,
      radii: Radii,
      typography: Typography,
      motion: Motion,
      setMode,
      toggleTheme,
    }),
    [mode, isDark, colors, statusColors]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
