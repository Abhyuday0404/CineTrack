import { Stack, Link } from 'expo-router';

import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Container } from '@/components/Container';
import { ScreenContent } from '@/components/ScreenContent';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTheme } from '@/context/ThemeContext';

export default function Home() {
  const { isDark } = useTheme();
  
  return (
    <View className={`flex flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <Stack.Screen 
        options={{ 
          title: 'Home',
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />
        }} 
      />
      <Container>
        <ScreenContent path="app/index.tsx" title="Home"></ScreenContent>
        <View className="gap-3">
          <Link href={{ pathname: '/details', params: { name: 'Dan' } }} asChild>
            <Button title="Show Details" />
          </Link>
          <Link href="/movies" asChild>
            <Button title="Browse Movies" />
          </Link>
          <Link href="/favorites" asChild>
            <Button title="My Favorites" variant="secondary" />
          </Link>
        </View>
      </Container>
    </View>
  );
}
