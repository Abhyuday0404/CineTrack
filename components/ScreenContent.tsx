import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

import { EditScreenInfo } from './EditScreenInfo';

type ScreenContentProps = {
  title: string;
  path: string;
  children?: React.ReactNode;
};

export const ScreenContent = ({ title, path, children }: ScreenContentProps) => {
  const { isDark } = useTheme();
  
  return (
    <View className={`items-center flex-1 justify-center ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <Text className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
        {title}
      </Text>
      <View className={`h-[1px] my-7 w-4/5 ${isDark ? 'bg-slate-700' : 'bg-gray-200'}`} />
      <EditScreenInfo path={path} />
      {children}
    </View>
  );
};
