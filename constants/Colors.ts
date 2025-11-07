/**
 * Color palette for the application
 * Avatar-inspired blue theme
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
    // Primary colors - Avatar blue theme
    primary: '#4dd0e1', // cyan-400
    primaryForeground: '#ffffff',
    
    // Secondary colors
    secondary: '#0d3356', // deep blue
    secondaryForeground: '#ffffff',
    
    // Background colors - Deep ocean blue gradient
    background: '#0a2540', // Deep blue
    backgroundGradient: '#1a4d7a', // Ocean blue
    foreground: '#ffffff',
    
    // Card colors - Translucent blue cards
    card: '#0d3356', // Deep blue with opacity
    cardForeground: '#ffffff',
    cardLight: '#164a73', // Lighter blue for hover/active
    
    // Border colors
    border: '#1a4d7a', // Ocean blue
    
    // Input colors
    input: '#0d3356',
    
    // Muted colors
    muted: '#0d3356',
    mutedForeground: '#b0d4e8', // Light cyan
    
    // Accent colors - Bright cyan accents
    accent: '#26c6da', // cyan-500
    accentForeground: '#ffffff',
    
    // Destructive colors
    destructive: '#f87171', // red-400
    destructiveForeground: '#ffffff',
    
    // Status colors
    success: '#4ade80', // green-400
    warning: '#fbbf24', // amber-400
    error: '#f87171', // red-400
    info: '#4dd0e1', // cyan-400
    
    // Text colors - All white/light for dark theme
    text: '#ffffff',
    textSecondary: '#b0d4e8', // Light cyan
    textTertiary: '#7fb3d1', // Medium cyan
  },
} as const;

export type ColorScheme = keyof typeof Colors;
export type ColorName = keyof typeof Colors.light;
