import '../global.css';

import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { ThemeProvider } from '../context/ThemeContext';
import { initDatabase } from '../services/database';

export default function Layout() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    // Initialize database before rendering any screens
    const setup = async () => {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        console.error('Failed to initialize database:', error);
        // Still set ready to true to allow app to function
        setDbReady(true);
      }
    };
    setup();
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' }}>
        <ActivityIndicator size="large" color="#818cf8" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <Stack />
    </ThemeProvider>
  );
}
