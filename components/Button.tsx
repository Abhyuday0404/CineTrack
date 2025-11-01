import { forwardRef } from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

type ButtonProps = {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
} & TouchableOpacityProps;

export const Button = forwardRef<View, ButtonProps>(
  ({ title, variant = 'primary', ...touchableProps }, ref) => {
    const { isDark } = useTheme();

    const getButtonStyles = () => {
      const baseStyles = 'items-center rounded-[28px] shadow-md p-4';
      
      switch (variant) {
        case 'secondary':
          return `${baseStyles} ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`;
        case 'outline':
          return `${baseStyles} ${isDark ? 'border-slate-600 bg-transparent' : 'border-slate-300 bg-transparent'} border-2`;
        case 'primary':
        default:
          return `${baseStyles} ${isDark ? 'bg-indigo-600' : 'bg-indigo-500'}`;
      }
    };

    const getTextStyles = () => {
      switch (variant) {
        case 'secondary':
          return isDark ? 'text-slate-100' : 'text-slate-900';
        case 'outline':
          return isDark ? 'text-slate-100' : 'text-slate-900';
        case 'primary':
        default:
          return 'text-white';
      }
    };

    return (
      <TouchableOpacity
        ref={ref}
        {...touchableProps}
        className={`${getButtonStyles()} ${touchableProps.className || ''}`}>
        <Text className={`${getTextStyles()} text-lg font-semibold text-center`}>{title}</Text>
      </TouchableOpacity>
    );
  }
);

Button.displayName = 'Button';
