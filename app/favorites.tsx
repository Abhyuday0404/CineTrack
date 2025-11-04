import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { getFavorites, removeFromFavorites, Movie, initDatabase, WatchStatus } from '../services/database';
import { getPosterUrl } from '../services/tmdb';
import { useFocusEffect } from '@react-navigation/native';

export default function FavoritesScreen() {
  const { isDark } = useTheme();
  const router = useRouter();
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<WatchStatus | 'All'>('All');

  const statusOptions: (WatchStatus | 'All')[] = ['All', 'To Watch', 'Watching', 'Completed', 'Dropped'];

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites();
    }, [statusFilter])
  );

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const filter = statusFilter === 'All' ? undefined : statusFilter;
      const favs = await getFavorites(filter);
      setFavorites(favs);
    } catch (err) {
      console.error('Error loading favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: WatchStatus | undefined) => {
    switch (status) {
      case 'To Watch':
        return isDark ? 'bg-blue-600' : 'bg-blue-500';
      case 'Watching':
        return isDark ? 'bg-green-600' : 'bg-green-500';
      case 'Completed':
        return isDark ? 'bg-purple-600' : 'bg-purple-500';
      case 'Dropped':
        return isDark ? 'bg-red-600' : 'bg-red-500';
      default:
        return isDark ? 'bg-slate-600' : 'bg-slate-500';
    }
  };

  const handleRemoveFavorite = async (imdbID: string) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this movie from favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFromFavorites(imdbID);
              await loadFavorites();
            } catch (err) {
              console.error('Error removing favorite:', err);
            }
          },
        },
      ]
    );
  };

  const handleMoviePress = (imdbID: string) => {
    router.push({
      pathname: '/movie-details',
      params: { id: imdbID },
    });
  };

  const renderMovie = ({ item }: { item: Movie }) => {
    const posterUrl = getPosterUrl(item.Poster);

    return (
      <TouchableOpacity
        onPress={() => handleMoviePress(item.imdbID)}
        className={`flex-row mb-4 rounded-xl overflow-hidden ${
          isDark ? 'bg-slate-800' : 'bg-white'
        } shadow-md`}
        activeOpacity={0.7}>
        {posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            className="w-28 h-40"
            resizeMode="cover"
          />
        ) : (
          <View className={`w-28 h-40 items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
            <Text className={isDark ? 'text-slate-400' : 'text-slate-500'}>No Image</Text>
          </View>
        )}

        <View className="flex-1 p-3 justify-between">
          <View>
            <Text className={`text-lg font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`} numberOfLines={2}>
              {item.Title}
            </Text>
            <Text className={`text-sm mb-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {item.Year}
            </Text>
            <View className="flex-row items-center mb-2">
              <Text className="text-yellow-500 mr-1">⭐</Text>
              <Text className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {item.imdbRating}
              </Text>
            </View>
            {item.watchStatus && (
              <View className={`self-start px-2 py-1 rounded-md mb-2 ${getStatusColor(item.watchStatus)}`}>
                <Text className="text-white text-xs font-semibold">{item.watchStatus}</Text>
              </View>
            )}
            {item.Genre && (
              <Text className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`} numberOfLines={1}>
                {item.Genre}
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={() => handleRemoveFavorite(item.imdbID)}
            className={`self-start px-3 py-1 rounded-md ${isDark ? 'bg-red-600' : 'bg-red-500'}`}>
            <Text className="text-white text-xs font-semibold">Remove</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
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

      {/* Status Filter */}
      <View className="px-4 pt-3">
        {/* Genre Stats Button */}
        <TouchableOpacity
          onPress={() => router.push('/genre-stats')}
          className={`mb-3 p-3 rounded-lg flex-row items-center justify-between ${
            isDark ? 'bg-indigo-900/30 border border-indigo-700' : 'bg-indigo-50 border border-indigo-200'
          }`}>
          <View className="flex-row items-center">
            <Text className="text-2xl mr-2">📊</Text>
            <View>
              <Text className={`text-sm font-semibold ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>
                Genre Statistics
              </Text>
              <Text className={`text-xs ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                See what genres you watch the most
              </Text>
            </View>
          </View>
          <Text className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>›</Text>
        </TouchableOpacity>

        <View className="flex-row gap-2 mb-3">
          {statusOptions.map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-lg ${
                statusFilter === status
                  ? status === 'All'
                    ? isDark
                      ? 'bg-indigo-600'
                      : 'bg-indigo-500'
                    : getStatusColor(status as WatchStatus)
                  : isDark
                    ? 'bg-slate-800'
                    : 'bg-slate-200'
              }`}>
              <Text
                className={`text-xs font-semibold ${
                  statusFilter === status
                    ? 'text-white'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                }`}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!loading && favorites.length === 0 && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {statusFilter === 'All' ? 'No Movies Yet' : `No ${statusFilter} Movies`}
          </Text>
          <Text className={`text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {statusFilter === 'All' 
              ? 'Add movies to your library to see them here'
              : `You don't have any movies marked as "${statusFilter}"`
            }
          </Text>
        </View>
      )}

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.imdbID}
        renderItem={renderMovie}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
