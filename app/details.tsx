import { View } from 'react-native';

import { Stack, useLocalSearchParams } from 'expo-router';

import { Container } from '@/components/Container';
import { ScreenContent } from '@/components/ScreenContent';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTheme } from '@/context/ThemeContext';

export default function Details() {
  const { name } = useLocalSearchParams();
  const { isDark } = useTheme();

  return (
    <View className={`flex flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <Stack.Screen 
        options={{ 
          title: 'Details',
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />
        }} 
      />
      <Container>
        <ScreenContent path="screens/details.tsx" title={`Showing details for user ${name}`} />
      </Container>
    </View>
  );
}
