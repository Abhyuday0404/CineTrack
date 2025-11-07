import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { MovieCard } from '../components/MovieCard';
import { searchMovies, Movie } from '../services/tmdb';

export default function MoviesScreen() {
  const { isDark } = useTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchType, setSearchType] = useState<'all' | 'movie' | 'series'>('all');

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search term');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const typeParam = searchType === 'all' ? '' : searchType;
      const response = await searchMovies(searchQuery, 1, typeParam);
      if (response.Response === 'False') {
        setError(response.Error || 'No results found');
        setMovies([]);
      } else {
        setMovies(response.Search);
      }
    } catch (err) {
      setError('Failed to search. Please check your API key.');
      console.error(err);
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
    <View className={`flex-1 ${isDark ? 'bg-[#0a2540]' : 'bg-slate-50'}`}>
      <Stack.Screen
        options={{
          title: 'MovieTracker',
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

      <View className="px-5 pt-6">
        {/* Hero Title */}
        <View className="mb-5">
          <Text className={`text-5xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}
            style={{ letterSpacing: 1 }}>
            Search
          </Text>
          <Text className={`text-base ${isDark ? 'text-[#4dd0e1]' : 'text-indigo-600'} font-medium`}
            style={{ letterSpacing: 0.5 }}>
            Find your favorites
          </Text>
        </View>

        {/* Search Type Filter */}
        <View className="flex-row gap-2 mb-4">
          {(['all', 'movie', 'series'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              onPress={() => setSearchType(type)}
              className={`px-5 py-3 rounded-2xl ${
                searchType === type
                  ? isDark
                    ? 'bg-[#26c6da]'
                    : 'bg-indigo-600'
                  : isDark
                    ? 'bg-[#0d3356]'
                    : 'bg-white'
              }`}
              style={searchType === type ? {
                shadowColor: isDark ? '#4dd0e1' : '#6366f1',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 8,
                elevation: 6,
              } : {}}>
              <Text
                className={`font-bold ${
                  searchType === type
                    ? 'text-white'
                    : isDark
                      ? 'text-[#b0d4e8]'
                      : 'text-slate-700'
                }`}>
                {type === 'all' ? 'All' : type === 'movie' ? 'Movies' : 'Series'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search Input */}
        <View className="flex-row gap-3 mb-5">
          <TextInput
            className={`flex-1 px-5 py-4 rounded-2xl text-base ${
              isDark ? 'bg-[#0d3356] text-white' : 'bg-white text-slate-900'
            }`}
            style={{
              shadowColor: isDark ? '#000' : '#0f172a',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDark ? 0.3 : 0.08,
              shadowRadius: 8,
              elevation: 3,
            }}
            placeholder={`Search ${searchType === 'all' ? 'movies & series' : searchType === 'movie' ? 'movies' : 'series'}...`}
            placeholderTextColor={isDark ? '#7fb3d1' : '#94a3b8'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={handleSearch}
            className={`px-7 py-4 rounded-2xl items-center justify-center ${
              isDark ? 'bg-[#26c6da]' : 'bg-indigo-600'
            }`}
            style={{
              shadowColor: isDark ? '#4dd0e1' : '#6366f1',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}>
            <Text className="text-white font-bold text-base">Go</Text>
          </TouchableOpacity>
        </View>

        {movies.length > 0 && (
          <TouchableOpacity onPress={() => {
            setSearchQuery('');
            setMovies([]);
            setError(null);
          }} className="mb-3">
            <Text className={`font-semibold ${isDark ? 'text-[#4dd0e1]' : 'text-indigo-600'}`}>
              ← Clear Results
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={isDark ? '#4dd0e1' : '#6366f1'} />
          <Text className={`mt-3 text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
            Searching...
          </Text>
        </View>
      )}

      {error && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-5xl mb-4">🎬</Text>
          <Text className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-700'}`}>
            Oops!
          </Text>
          <Text className={`text-center ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
            {error}
          </Text>
        </View>
      )}

      {!loading && !error && movies.length === 0 && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-6xl mb-5">🎥</Text>
          <Text className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Ready to Search
          </Text>
          <Text className={`text-center text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
            Enter a movie or series name above to discover amazing content
          </Text>
        </View>
      )}

      {!loading && !error && movies.length > 0 && (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.imdbID}
          renderItem={({ item }) => (
            <View className="px-5">
              <MovieCard movie={item} onPress={handleMoviePress} />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
