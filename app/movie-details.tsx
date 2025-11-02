import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { StreamingAvailability } from '../components/StreamingAvailability';
import { getMovieDetails, OMDBMovieDetails, getPosterUrl } from '../services/tmdb';
import { getStreamingAvailability, StreamingSource } from '../services/watchmode';
import { 
  addToFavorites, 
  removeFromFavorites, 
  isFavorite, 
  Movie,
  saveStreamingSources,
  getStreamingSources as getStoredStreamingSources,
  initDatabase
} from '../services/database';

export default function MovieDetailsScreen() {
  const { isDark } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [movie, setMovie] = useState<OMDBMovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [streamingSources, setStreamingSources] = useState<StreamingSource[]>([]);
  const [loadingStreaming, setLoadingStreaming] = useState(false);

  useEffect(() => {
    // Initialize database first
    const init = async () => {
      try {
        await initDatabase();
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (id) {
      loadMovieDetails();
      checkFavoriteStatus();
      loadStreamingAvailability();
    }
  }, [id]);

  const loadMovieDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const details = await getMovieDetails(id as string);
      setMovie(details);
    } catch (err) {
      setError('Failed to load movie details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    try {
      const isFav = await isFavorite(id as string);
      setFavorite(isFav);
    } catch (err) {
      console.error('Error checking favorite status:', err);
    }
  };

  const loadStreamingAvailability = async () => {
    setLoadingStreaming(true);
    try {
      // First, try to get from local database - India region only
      const storedSources = await getStoredStreamingSources(id as string, 'IN');
      
      if (storedSources.length > 0) {
        // Convert stored sources to StreamingSource format
        const sources: StreamingSource[] = storedSources.map(s => ({
          source_id: s.source_id,
          name: s.name,
          type: s.type,
          region: s.region,
          web_url: s.web_url,
          price: s.price,
        }));
        setStreamingSources(sources);
      } else {
        // Fetch from API if not in database - India region
        const sources = await getStreamingAvailability(id as string, 'IN');
        setStreamingSources(sources);
        
        // Save to database for offline access
        if (sources.length > 0) {
          await saveStreamingSources(id as string, sources);
        }
      }
    } catch (err) {
      console.error('Error loading streaming availability:', err);
    } finally {
      setLoadingStreaming(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!movie) return;

    setSavingFavorite(true);
    try {
      if (favorite) {
        await removeFromFavorites(movie.imdbID);
        setFavorite(false);
        Alert.alert('Removed', 'Movie removed from favorites');
      } else {
        const movieData: Movie = {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Plot: movie.Plot,
          Poster: movie.Poster,
          Genre: movie.Genre,
          imdbRating: movie.imdbRating,
          Runtime: movie.Runtime,
          Director: movie.Director,
          Actors: movie.Actors,
        };
        await addToFavorites(movieData);
        setFavorite(true);
        Alert.alert('Added', 'Movie added to favorites');
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      Alert.alert('Error', 'Failed to update favorites');
    } finally {
      setSavingFavorite(false);
    }
  };

  if (loading) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
        <Stack.Screen options={{ title: 'Loading...' }} />
        <ActivityIndicator size="large" color={isDark ? '#818cf8' : '#6366f1'} />
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
        <Stack.Screen options={{ title: 'Error' }} />
        <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>{error || 'Movie not found'}</Text>
      </View>
    );
  }

  const posterUrl = getPosterUrl(movie.Poster);

  return (
    <View className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <Stack.Screen
        options={{
          title: movie.Title,
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />,
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Poster and Title Section */}
        <View className="items-center p-6">
          {posterUrl ? (
            <Image
              source={{ uri: posterUrl }}
              className="w-64 h-96 rounded-lg mb-4"
              resizeMode="cover"
            />
          ) : (
            <View className={`w-64 h-96 rounded-lg mb-4 items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-500'}>No Poster</Text>
            </View>
          )}

          <Text className={`text-2xl font-bold text-center mb-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            {movie.Title}
          </Text>
          
          <View className="flex-row items-center mb-4">
            <Text className="text-yellow-500 mr-2 text-xl">⭐</Text>
            <Text className={`text-xl font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {movie.imdbRating}
            </Text>
            <Text className={`text-sm ml-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              / 10
            </Text>
          </View>
        </View>

        <View className="px-6">
          {/* Movie Info */}
          <View className={`mb-6 p-4 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <View className="flex-row justify-between mb-2">
              <Text className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Year:
              </Text>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                {movie.Year}
              </Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Runtime:
              </Text>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                {movie.Runtime}
              </Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Rated:
              </Text>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                {movie.Rated}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Genre:
              </Text>
              <Text className={`flex-1 text-right ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {movie.Genre}
              </Text>
            </View>
          </View>

          {/* Plot */}
          <View className="mb-6">
            <Text className={`text-xl font-bold mb-3 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              Plot
            </Text>
            <Text className={`text-base leading-6 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {movie.Plot}
            </Text>
          </View>

          {/* Cast & Crew */}
          <View className="mb-6">
            <Text className={`text-xl font-bold mb-3 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              Cast & Crew
            </Text>
            <View className="mb-2">
              <Text className={`font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Director:
              </Text>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                {movie.Director}
              </Text>
            </View>
            <View>
              <Text className={`font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Actors:
              </Text>
              <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                {movie.Actors}
              </Text>
            </View>
          </View>

          {/* Streaming Availability */}
          <View className="mb-6">
            {loadingStreaming ? (
              <View className="items-center py-6">
                <ActivityIndicator size="small" color={isDark ? '#818cf8' : '#6366f1'} />
                <Text className={`mt-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Loading streaming availability...
                </Text>
              </View>
            ) : (
              <StreamingAvailability sources={streamingSources} region="IN" />
            )}
          </View>

          {/* Add to Favorites Button */}
          <TouchableOpacity
            onPress={handleToggleFavorite}
            disabled={savingFavorite}
            className={`py-4 rounded-xl items-center justify-center mb-6 ${
              favorite
                ? isDark
                  ? 'bg-red-600'
                  : 'bg-red-500'
                : isDark
                  ? 'bg-indigo-600'
                  : 'bg-indigo-500'
            } ${savingFavorite ? 'opacity-50' : ''}`}>
            {savingFavorite ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-lg font-semibold">
                {favorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
