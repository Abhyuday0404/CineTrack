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
    <View className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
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
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />,
        }}
      />

      <View className="px-4 pt-4">
        {/* Search Type Filter */}
        <View className="flex-row gap-2 mb-3">
          {(['all', 'movie', 'series'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              onPress={() => setSearchType(type)}
              className={`px-4 py-2 rounded-lg ${
                searchType === type
                  ? isDark
                    ? 'bg-indigo-600'
                    : 'bg-indigo-500'
                  : isDark
                    ? 'bg-slate-800'
                    : 'bg-slate-200'
              }`}>
              <Text
                className={`font-medium ${
                  searchType === type
                    ? 'text-white'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                }`}>
                {type === 'all' ? 'All' : type === 'movie' ? 'Movies' : 'Series'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search Input */}
        <View className="flex-row gap-2 mb-4">
          <TextInput
            className={`flex-1 px-4 py-3 rounded-lg ${
              isDark ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-900'
            }`}
            placeholder={`Search ${searchType === 'all' ? 'movies & series' : searchType === 'movie' ? 'movies' : 'series'}...`}
            placeholderTextColor={isDark ? '#94a3b8' : '#64748b'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={handleSearch}
            className={`px-6 py-3 rounded-lg items-center justify-center ${
              isDark ? 'bg-indigo-600' : 'bg-indigo-500'
            }`}>
            <Text className="text-white font-semibold">Search</Text>
          </TouchableOpacity>
        </View>

        {movies.length > 0 && (
          <TouchableOpacity onPress={() => {
            setSearchQuery('');
            setMovies([]);
            setError(null);
          }} className="mb-2">
            <Text className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>
              ← Clear Results
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
        </View>
      )}

      {error && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className={`text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {error}
          </Text>
        </View>
      )}

      {!loading && !error && movies.length === 0 && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Search for Movies
          </Text>
          <Text className={`text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Enter a movie title to search
          </Text>
        </View>
      )}

      {!loading && !error && movies.length > 0 && (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.imdbID}
          renderItem={({ item }) => <MovieCard movie={item} onPress={handleMoviePress} />}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
