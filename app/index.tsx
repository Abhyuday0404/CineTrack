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
    <View className={`flex flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <Stack.Screen 
        options={{ 
          title: 'MovieTracker',
          headerStyle: {
            backgroundColor: isDark ? '#1e293b' : '#ffffff',
          },
          headerTintColor: isDark ? '#f1f5f9' : '#0f172a',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />
        }} 
      />
      
      <FlatList
        data={trendingMovies}
        keyExtractor={(item) => item.imdbID}
        ListHeaderComponent={() => (
          <View className="px-4 pt-4 pb-2">
            <Text className={`text-2xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              Trending Now
            </Text>
            <Text className={`text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Popular movies and series
            </Text>
            
            {loading && (
              <View className="py-8 items-center">
                <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
                <Text className={`mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Loading trending content...
                </Text>
              </View>
            )}
          </View>
        )}
        renderItem={({ item }) => (
          <View className="px-4">
            <MovieCard movie={item} onPress={handleMoviePress} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center justify-center py-8">
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                No movies available
              </Text>
            </View>
          ) : null
        }
      />

      {/* Bottom Action Buttons */}
      <View 
        className={`absolute bottom-0 left-0 right-0 px-4 py-3 ${
          isDark ? 'bg-slate-900' : 'bg-white'
        }`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        }}>
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => router.push('/movies')}
            className={`flex-1 py-4 rounded-xl items-center justify-center ${
              isDark ? 'bg-indigo-600' : 'bg-indigo-500'
            }`}
            activeOpacity={0.7}>
            <Text className="text-white text-base font-semibold">Browse</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => router.push('/favorites')}
            className={`flex-1 py-4 rounded-xl items-center justify-center ${
              isDark ? 'bg-purple-600' : 'bg-purple-500'
            }`}
            activeOpacity={0.7}>
            <Text className="text-white text-base font-semibold">My Library</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
