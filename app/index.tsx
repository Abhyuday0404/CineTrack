import { Stack, Link, useRouter } from 'expo-router';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { Button } from '@/components/Button';
import { Container } from '@/components/Container';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MovieCard } from '@/components/MovieCard';
import { useTheme } from '@/context/ThemeContext';
import { searchMovies, Movie } from '@/services/tmdb';

export default function Home() {
  const { isDark } = useTheme();
  const router = useRouter();
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  // List of popular recent movies to fetch
  const popularTitles = [
    'Oppenheimer',
    'Barbie',
    'Dune',
    'The Batman',
    'Top Gun Maverick',
    'Avatar',
    'Spider-Man',
    'Interstellar'
  ];

  useEffect(() => {
    loadTrendingMovies();
  }, []);

  const loadTrendingMovies = async () => {
    setLoading(true);
    try {
      const allMovies: Movie[] = [];
      
      // Fetch a few popular titles
      for (const title of popularTitles.slice(0, 6)) {
        try {
          const response = await searchMovies(title, 1);
          if (response.Search && response.Search.length > 0) {
            allMovies.push(response.Search[0]);
          }
        } catch (err) {
          console.error(`Error fetching ${title}:`, err);
        }
      }
      
      setTrendingMovies(allMovies);
    } catch (err) {
      console.error('Error loading trending movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMoviePress = (movie: Movie) => {
    router.push({
      pathname: '/movie-details',
      params: { id: movie.imdbID },
    });
  };

  return (
    <View className={`flex flex-1 ${isDark ? 'bg-[#0a2540]' : 'bg-slate-50'}`}>
      <Stack.Screen 
        options={{ 
          title: 'CineTrack',
          headerStyle: {
            backgroundColor: isDark ? '#0a2540' : '#ffffff',
          },
          headerTintColor: isDark ? '#ffffff' : '#0f172a',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
            color: isDark ? '#ffffff' : '#0f172a',
          },
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />,
          headerShadowVisible: false,
        }} 
      />
      
      <FlatList
        data={trendingMovies}
        keyExtractor={(item) => item.imdbID}
        ListHeaderComponent={() => (
          <View className="px-5 pt-6 pb-3">
            {/* Hero Section with Avatar-inspired styling */}
            <View className="mb-6">
              <Text className={`text-5xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}
                style={{ letterSpacing: 1 }}>
                Discover
              </Text>
              <Text className={`text-base ${isDark ? 'text-[#4dd0e1]' : 'text-indigo-600'} font-medium`}
                style={{ letterSpacing: 0.5 }}>
                Popular picks for you
              </Text>
            </View>
            
            {loading && (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color={isDark ? '#4dd0e1' : '#6366f1'} />
                <Text className={`mt-3 text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                  Discovering movies...
                </Text>
              </View>
            )}
          </View>
        )}
        renderItem={({ item }) => (
          <View className="px-5 mb-1">
            <MovieCard movie={item} onPress={handleMoviePress} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center justify-center py-12">
              <Text className={`text-lg ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                No movies to display
              </Text>
            </View>
          ) : null
        }
      />

      {/* Bottom Navigation Bar - Avatar theme */}
      <View 
        className={`absolute bottom-0 left-0 right-0 px-6 pt-4 pb-6 ${
          isDark ? 'bg-[#0d3356]/95' : 'bg-white/95'
        }`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.5 : 0.15,
          shadowRadius: 12,
          elevation: 15,
        }}>
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => router.push('/movies')}
            className={`flex-1 py-4 rounded-2xl items-center justify-center ${
              isDark ? 'bg-[#26c6da]' : 'bg-indigo-600'
            }`}
            style={{
              shadowColor: isDark ? '#4dd0e1' : '#4f46e5',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">Search</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => router.push('/favorites')}
            className={`flex-1 py-4 rounded-2xl items-center justify-center ${
              isDark ? 'bg-[#26c6da]' : 'bg-indigo-600'
            }`}
            style={{
              shadowColor: isDark ? '#4dd0e1' : '#4f46e5',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">Library</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/genre-stats')}
            className={`flex-1 py-4 rounded-2xl items-center justify-center ${
              isDark ? 'bg-[#26c6da]' : 'bg-indigo-600'
            }`}
            style={{
              shadowColor: isDark ? '#4dd0e1' : '#4f46e5',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">Stats</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
