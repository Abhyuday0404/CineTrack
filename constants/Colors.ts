/**
 * Color palette for the application
 * Organized by theme (light/dark)
 */

export const Colors = {
  light: {
    // Primary colors
    primary: '#6366f1', // indigo-500
    primaryForeground: '#ffffff',
    
    // Secondary colors
    secondary: '#f1f5f9', // slate-100
    secondaryForeground: '#0f172a', // slate-900
    
    // Background colors
    background: '#ffffff',
    foreground: '#0f172a', // slate-900
    
    // Card colors
    card: '#ffffff',
    cardForeground: '#0f172a',
    
    // Border colors
    border: '#e2e8f0', // slate-200
    
    // Input colors
    input: '#e2e8f0',
    
    // Muted colors
    muted: '#f1f5f9', // slate-100
    mutedForeground: '#64748b', // slate-500
    
    // Accent colors
    accent: '#f1f5f9', // slate-100
    accentForeground: '#0f172a',
    
    // Destructive colors
    destructive: '#ef4444', // red-500
    destructiveForeground: '#ffffff',
    
    // Status colors
    success: '#22c55e', // green-500
    warning: '#f59e0b', // amber-500
    error: '#ef4444', // red-500
    info: '#3b82f6', // blue-500
    
    // Text colors
    text: '#0f172a',
    textSecondary: '#64748b',
    textTertiary: '#94a3b8',
  },
  dark: {
    // Primary colors
    primary: '#818cf8', // indigo-400
    primaryForeground: '#1e1b4b', // indigo-950
    
    // Secondary colors
    secondary: '#1e293b', // slate-800
    secondaryForeground: '#f1f5f9',
    
    // Background colors
    background: '#0f172a', // slate-900
    foreground: '#f1f5f9', // slate-100
    
    // Card colors
    card: '#1e293b', // slate-800
    cardForeground: '#f1f5f9',
    
    // Border colors
    border: '#334155', // slate-700
    
    // Input colors
    input: '#334155',
    
    // Muted colors
    muted: '#1e293b', // slate-800
    mutedForeground: '#94a3b8', // slate-400
    
    // Accent colors
    accent: '#1e293b', // slate-800
    accentForeground: '#f1f5f9',
    
    // Destructive colors
    destructive: '#f87171', // red-400
    destructiveForeground: '#7f1d1d', // red-950
    
    // Status colors
    success: '#4ade80', // green-400
    warning: '#fbbf24', // amber-400
    error: '#f87171', // red-400
    info: '#60a5fa', // blue-400
    
    // Text colors
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    textTertiary: '#64748b',
  },
} as const;

export type ColorScheme = keyof typeof Colors;
export type ColorName = keyof typeof Colors.light;
