import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export const Container = ({ children }: { children: React.ReactNode }) => {
  const { isDark } = useTheme();
  
  return (
    <SafeAreaView className={`flex flex-1 m-6 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      {children}
    </SafeAreaView>
  );
};
