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
  initDatabase,
  WatchStatus,
  updateWatchStatus,
  getWatchStatus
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
  const [watchStatus, setWatchStatus] = useState<WatchStatus | null>(null);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const watchStatusOptions: WatchStatus[] = ['To Watch', 'Watching', 'Completed'];

  useEffect(() => {
    if (id) {
      loadMovieDetails();
      checkFavoriteStatus();
      loadStreamingAvailability();
      loadWatchStatus();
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

  const loadWatchStatus = async () => {
    try {
      const status = await getWatchStatus(id as string);
      setWatchStatus(status);
    } catch (err) {
      console.error('Error loading watch status:', err);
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
        setWatchStatus(null);
        Alert.alert('Removed', 'Movie removed from library');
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
          watchStatus: 'To Watch',
        };
        await addToFavorites(movieData);
        setFavorite(true);
        setWatchStatus('To Watch');
        Alert.alert('Added', 'Movie added to library');
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      Alert.alert('Error', 'Failed to update library');
    } finally {
      setSavingFavorite(false);
    }
  };

  const handleStatusChange = async (status: WatchStatus) => {
    if (!movie) return;
    
    try {
      await updateWatchStatus(movie.imdbID, status);
      setWatchStatus(status);
      setShowStatusMenu(false);
    } catch (err) {
      console.error('Error updating watch status:', err);
      Alert.alert('Error', 'Failed to update watch status');
    }
  };

  const getStatusColor = (status: WatchStatus) => {
    switch (status) {
      case 'To Watch':
        return isDark ? 'bg-blue-600' : 'bg-blue-500';
      case 'Watching':
        return isDark ? 'bg-green-600' : 'bg-green-500';
      case 'Completed':
        return isDark ? 'bg-purple-600' : 'bg-purple-500';
    }
  };

  if (loading) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-[#0a2540]' : 'bg-slate-50'}`}>
        <Stack.Screen options={{ title: 'Loading...' }} />
        <ActivityIndicator size="large" color={isDark ? '#4dd0e1' : '#6366f1'} />
        <Text className={`mt-3 text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
          Loading details...
        </Text>
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-[#0a2540]' : 'bg-slate-50'}`}>
        <Stack.Screen options={{ title: 'Error' }} />
        <Text className="text-5xl mb-4">😔</Text>
        <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>{error || 'Movie not found'}</Text>
      </View>
    );
  }

  const posterUrl = getPosterUrl(movie.Poster);

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#0a2540]' : 'bg-slate-50'}`}>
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

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Poster and Title Section */}
        <View className="items-center px-6 pt-6 pb-4">
          {posterUrl ? (
            <Image
              source={{ uri: posterUrl }}
              className="w-72 h-[28rem] rounded-3xl mb-5"
              resizeMode="cover"
              style={{
                shadowColor: isDark ? '#000' : '#0f172a',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: isDark ? 0.6 : 0.25,
                shadowRadius: 20,
              }}
            />
          ) : (
            <View className={`w-72 h-[28rem] rounded-3xl mb-5 items-center justify-center ${isDark ? 'bg-[#0d3356]' : 'bg-slate-200'}`}>
              <Text className="text-5xl mb-2">🎬</Text>
              <Text className={`text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-400'}`}>No Poster</Text>
            </View>
          )}

          <Text className={`text-3xl font-extrabold text-center mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {movie.Title}
          </Text>
          
          <View className="flex-row items-center mb-5">
            <View className={`px-5 py-3 rounded-2xl ${isDark ? 'bg-[#26c6da]/30' : 'bg-amber-100'}`}>
              <View className="flex-row items-center">
                <Text className="text-amber-500 mr-2 text-2xl">⭐</Text>
                <Text className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-amber-700'}`}>
                  {movie.imdbRating}
                </Text>
                <Text className={`text-base ml-1 ${isDark ? 'text-white' : 'text-amber-600'}`}>
                  / 10
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="px-6">
          {/* Movie Info */}
          <View className={`mb-6 p-5 rounded-3xl ${isDark ? 'bg-[#0d3356]' : 'bg-white'}`}
            style={{
              shadowColor: isDark ? '#000' : '#0f172a',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isDark ? 0.5 : 0.1,
              shadowRadius: 12,
              elevation: 6,
            }}>
            <View className="flex-row justify-between mb-3">
              <Text className={`font-bold text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                Year:
              </Text>
              <Text className={`font-semibold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {movie.Year}
              </Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text className={`font-bold text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                Runtime:
              </Text>
              <Text className={`font-semibold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {movie.Runtime}
              </Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text className={`font-bold text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                Rated:
              </Text>
              <Text className={`font-semibold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {movie.Rated}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className={`font-bold text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                Genre:
              </Text>
              <Text className={`flex-1 text-right font-semibold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {movie.Genre}
              </Text>
            </View>
          </View>

          {/* Plot */}
          <View className="mb-6">
            <Text className={`text-2xl font-extrabold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Plot
            </Text>
            <View className={`p-5 rounded-3xl ${isDark ? 'bg-[#0d3356]' : 'bg-white'}`}
              style={{
                shadowColor: isDark ? '#000' : '#0f172a',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: isDark ? 0.4 : 0.1,
                shadowRadius: 12,
                elevation: 6,
              }}>
              <Text className={`text-base leading-7 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {movie.Plot}
              </Text>
            </View>
          </View>

          {/* Cast & Crew */}
          <View className="mb-6">
            <Text className={`text-2xl font-extrabold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Cast & Crew
            </Text>
            <View className={`p-5 rounded-3xl ${isDark ? 'bg-[#0d3356]' : 'bg-white'}`}
              style={{
                shadowColor: isDark ? '#000' : '#0f172a',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: isDark ? 0.5 : 0.1,
                shadowRadius: 12,
                elevation: 6,
              }}>
              <View className="mb-4">
                <Text className={`font-bold text-base mb-2 ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                  Director:
                </Text>
                <Text className={`text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {movie.Director}
                </Text>
              </View>
              <View>
                <Text className={`font-bold text-base mb-2 ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                  Actors:
                </Text>
                <Text className={`text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {movie.Actors}
                </Text>
              </View>
            </View>
          </View>

          {/* Streaming Availability */}
          <View className="mb-6">
            {loadingStreaming ? (
              <View className="items-center py-6">
                <ActivityIndicator size="small" color={isDark ? '#4dd0e1' : '#6366f1'} />
                <Text className={`mt-2 text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
                  Loading streaming availability...
                </Text>
              </View>
            ) : (
              <StreamingAvailability sources={streamingSources} region="IN" />
            )}
          </View>

          {/* Watch Status Selector - Only show if in library */}
          {favorite && (
            <View className="mb-6">
              <Text className={`text-xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Watch Status
              </Text>
              
              {showStatusMenu ? (
                <View className="gap-2">
                  {watchStatusOptions.map((status) => (
                    <TouchableOpacity
                      key={status}
                      onPress={() => handleStatusChange(status)}
                      className={`py-3 px-4 rounded-lg ${
                        watchStatus === status
                          ? getStatusColor(status)
                          : isDark
                            ? 'bg-[#0d3356]'
                            : 'bg-slate-100'
                      }`}>
                      <Text
                        className={`font-semibold ${
                          watchStatus === status
                            ? 'text-white'
                            : isDark
                              ? 'text-[#b0d4e8]'
                              : 'text-slate-700'
                        }`}>
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    onPress={() => setShowStatusMenu(false)}
                    className={`py-2 px-4 rounded-lg ${isDark ? 'bg-[#164a73]' : 'bg-slate-200'}`}>
                    <Text className={`text-center ${isDark ? 'text-white' : 'text-slate-600'}`}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setShowStatusMenu(true)}
                  className={`py-3 px-4 rounded-lg flex-row items-center justify-between ${watchStatus ? getStatusColor(watchStatus) : isDark ? 'bg-[#0d3356]' : 'bg-slate-200'}`}>
                  <Text className={`font-semibold ${watchStatus ? 'text-white' : isDark ? 'text-[#b0d4e8]' : 'text-slate-700'}`}>
                    {watchStatus || 'Set Watch Status'}
                  </Text>
                  <Text className={`font-semibold text-2xl ${watchStatus ? 'text-white' : isDark ? 'text-[#b0d4e8]' : 'text-slate-700'}`}>
                    {showStatusMenu ? '▴' : '▾'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Add to Library Button */}
          <TouchableOpacity
            onPress={handleToggleFavorite}
            disabled={savingFavorite}
            className={`py-5 rounded-3xl items-center justify-center mb-6 ${
              favorite
                ? isDark
                  ? 'bg-red-600'
                  : 'bg-red-600'
                : isDark
                  ? 'bg-[#26c6da]'
                  : 'bg-indigo-600'
            } ${savingFavorite ? 'opacity-50' : ''}`}
            style={{
              shadowColor: favorite ? '#dc2626' : (isDark ? '#4dd0e1' : '#6366f1'),
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.5,
              shadowRadius: 12,
              elevation: 8,
            }}>
            {savingFavorite ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-lg font-extrabold">
                {favorite ? '❤️ Remove from Library' : '💜 Add to Library'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
