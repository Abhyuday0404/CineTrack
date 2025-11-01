import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'icon' | 'button' | 'minimal';
  className?: string;
}

export function ThemeToggle({ variant = 'button', className = '' }: ThemeToggleProps) {
  const { theme, setTheme, isDark } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const getThemeIcon = () => {
    return theme === 'light' ? '☀️' : '🌙';
  };

  const getThemeLabel = () => {
    return theme === 'light' ? 'Light' : 'Dark';
  };

  if (variant === 'icon') {
    return (
      <TouchableOpacity
        onPress={toggleTheme}
        className={`w-12 h-12 items-center justify-center rounded-full ${
          isDark ? 'bg-slate-800' : 'bg-slate-100'
        } ${className}`}
        accessibilityLabel={`Switch theme. Current: ${getThemeLabel()}`}
        accessibilityRole="button">
        <Text className="text-2xl">{getThemeIcon()}</Text>
      </TouchableOpacity>
    );
  }

  if (variant === 'minimal') {
    return (
      <TouchableOpacity
        onPress={toggleTheme}
        className={`px-3 py-2 rounded-lg ${
          isDark ? 'bg-slate-800' : 'bg-slate-100'
        } ${className}`}
        accessibilityLabel={`Switch theme. Current: ${getThemeLabel()}`}
        accessibilityRole="button">
        <Text className="text-lg">{getThemeIcon()}</Text>
      </TouchableOpacity>
    );
  }

  // Default 'button' variant
  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className={`flex-row items-center justify-center px-4 py-3 rounded-lg ${
        isDark ? 'bg-slate-800' : 'bg-slate-100'
      } ${className}`}
      accessibilityLabel={`Switch theme. Current: ${getThemeLabel()}`}
      accessibilityRole="button">
      <Text className="text-2xl mr-2">{getThemeIcon()}</Text>
      <Text className={`text-base font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
        {getThemeLabel()}
      </Text>
    </TouchableOpacity>
  );
}

// Simple toggle between light and dark
export function SimpleThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme, isDark } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className={`w-14 h-8 rounded-full p-1 ${
        isDark ? 'bg-indigo-600' : 'bg-slate-300'
      } ${className}`}
      accessibilityLabel={`Toggle theme. Current: ${theme}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}>
      <View
        className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </TouchableOpacity>
  );
}

// Theme selector with both options
export function ThemeSelector({ className = '' }: { className?: string }) {
  const { theme, setTheme, isDark } = useTheme();

  const options: Array<{ value: 'light' | 'dark'; label: string; icon: string }> = [
    { value: 'light', label: 'Light', icon: '☀️' },
    { value: 'dark', label: 'Dark', icon: '🌙' },
  ];

  return (
    <View className={`flex-row gap-2 ${className}`}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          onPress={() => setTheme(option.value)}
          className={`flex-1 items-center justify-center px-4 py-3 rounded-lg ${
            theme === option.value
              ? isDark
                ? 'bg-indigo-600'
                : 'bg-indigo-500'
              : isDark
                ? 'bg-slate-800'
                : 'bg-slate-100'
          }`}
          accessibilityLabel={`${option.label} theme`}
          accessibilityRole="button"
          accessibilityState={{ selected: theme === option.value }}>
          <Text className="text-2xl mb-1">{option.icon}</Text>
          <Text
            className={`text-sm font-medium ${
              theme === option.value
                ? 'text-white'
                : isDark
                  ? 'text-slate-300'
                  : 'text-slate-700'
            }`}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
