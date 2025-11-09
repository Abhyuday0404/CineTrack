import '../global.css';

import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, Text } from 'react-native';
import { ThemeProvider } from '../context/ThemeContext';
import { initDatabase, rebuildGenreStats } from '../services/database';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';

export default function Layout() {
  const [dbReady, setDbReady] = useState(false);
  const [fontsLoaded] = useFonts({
    SourceCodePro: require('../assets/fonts/SourceCodePro-VariableFont_wght.ttf'),
  });

  useEffect(() => {
    // Initialize database before rendering any screens
    const setup = async () => {
      try {
        const db = await initDatabase();
        console.log('Database ready:', !!db);
        
        // Add a small delay to ensure database is fully ready
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Rebuild genre stats on app start to ensure they're up to date
        // This happens in the background and won't block the UI
        rebuildGenreStats().catch(err => 
          console.error('Error rebuilding genre stats:', err)
        );
        
        setDbReady(true);
      } catch (error) {
        console.error('Failed to initialize database:', error);
        // Still set ready to true to allow app to function
        setDbReady(true);
      }
    };
    setup();
  }, []);

  if (!dbReady || !fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a2540' }}>
        <Text style={{ fontSize: 48, marginBottom: 20 }}>🎬</Text>
        <ActivityIndicator size="large" color="#4dd0e1" />
        <Text style={{ color: '#b0d4e8', marginTop: 16, fontSize: 16 }}>Loading CineTrack...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>

    <ThemeProvider>
      <Stack />
    </ThemeProvider>
    </SafeAreaView>
  );
}
