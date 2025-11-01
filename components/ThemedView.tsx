import React, { ReactNode } from 'react';
import { View, ViewProps } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemedViewProps extends ViewProps {
  children: ReactNode;
  lightClassName?: string;
  darkClassName?: string;
}

/**
 * A View component that automatically applies className based on the current theme
 */
export function ThemedView({ 
  children, 
  className = '', 
  lightClassName = '', 
  darkClassName = '',
  ...props 
}: ThemedViewProps) {
  const { isDark } = useTheme();
  
  const themeSpecificClass = isDark ? darkClassName : lightClassName;
  const finalClassName = `${className} ${themeSpecificClass}`.trim();

  return (
    <View {...props} className={finalClassName}>
      {children}
    </View>
  );
}
