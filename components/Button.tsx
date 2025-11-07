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
      const baseStyles = 'items-center rounded-3xl p-5';
      
      switch (variant) {
        case 'secondary':
          return `${baseStyles} ${isDark ? 'bg-[#164a73]' : 'bg-slate-200'}`;
        case 'outline':
          return `${baseStyles} ${isDark ? 'border-[#4dd0e1] bg-transparent' : 'border-slate-300 bg-transparent'} border-2`;
        case 'primary':
        default:
          return `${baseStyles} ${isDark ? 'bg-[#26c6da]' : 'bg-indigo-600'}`;
      }
    };

    const getTextStyles = () => {
      switch (variant) {
        case 'secondary':
          return isDark ? 'text-white' : 'text-slate-900';
        case 'outline':
          return isDark ? 'text-[#4dd0e1]' : 'text-slate-900';
        case 'primary':
        default:
          return 'text-white';
      }
    };

    const getShadowStyle = () => {
      if (variant === 'primary') {
        return {
          shadowColor: isDark ? '#4dd0e1' : '#6366f1',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.5,
          shadowRadius: 12,
          elevation: 8,
        };
      }
      return {};
    };

    return (
      <TouchableOpacity
        ref={ref}
        {...touchableProps}
        style={getShadowStyle()}
        className={`${getButtonStyles()} ${touchableProps.className || ''}`}
        activeOpacity={0.85}>
        <Text className={`${getTextStyles()} text-lg font-extrabold text-center`}>{title}</Text>
      </TouchableOpacity>
    );
  }
);

Button.displayName = 'Button';
