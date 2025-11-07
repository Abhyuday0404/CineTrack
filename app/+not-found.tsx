import { Link, Stack } from 'expo-router';

import { Text, View } from 'react-native';

import { Container } from '@/components/Container';
import { useTheme } from '@/context/ThemeContext';

export default function NotFoundScreen() {
  const { isDark } = useTheme();
  
  return (
    <View className={`flex flex-1 ${isDark ? 'bg-[#0a2540]' : 'bg-white'}`}>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <Container>
        <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {"This screen doesn't exist."}
        </Text>
        <Link href="/" className="mt-4 pt-4">
          <Text className={`text-base ${isDark ? 'text-[#4dd0e1]' : 'text-[#2e78b7]'}`}>
            Go to home screen!
          </Text>
        </Link>
      </Container>
    </View>
  );
}
