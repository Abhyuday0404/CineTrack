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

  const statusOptions: (WatchStatus | 'All')[] = ['All', 'To Watch', 'Watching', 'Completed'];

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

      {/* Header Section */}
      <View className="px-5 pt-3 pb-2">
        <Text className={`text-3xl font-extrabold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}
          style={{ letterSpacing: 0.3 }}>
          Library
        </Text>
        <Text className={`text-sm ${isDark ? 'text-[#4dd0e1]' : 'text-purple-600'} font-medium mb-3`}
          style={{ letterSpacing: 0.2 }}>
          Your collection
        </Text>

        {/* Status Filter Pills */}
        <View className="flex-row gap-2 mb-4">
          {statusOptions.map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setStatusFilter(status)}
              className={`px-4 py-3 rounded-xl flex-1 items-center justify-center ${
                statusFilter === status
                  ? status === 'All'
                    ? isDark
                      ? 'bg-[#26c6da]'
                      : 'bg-indigo-600'
                    : getStatusColor(status as WatchStatus)
                  : isDark
                    ? 'bg-[#0d3356]'
                    : 'bg-white'
              }`}
              style={statusFilter === status ? {
                shadowColor: status === 'All' ? (isDark ? '#4dd0e1' : '#6366f1') : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 5,
                elevation: 4,
              } : {}}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                className={`text-sm font-bold ${
                  statusFilter === status
                    ? 'text-white'
                    : isDark
                      ? 'text-[#b0d4e8]'
                      : 'text-slate-700'
                }`}>
                {status === 'To Watch' ? 'To Watch' : status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!loading && favorites.length === 0 && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-6xl mb-5">💜</Text>
          <Text className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {statusFilter === 'All' ? 'Your Library is Empty' : `No ${statusFilter} Movies`}
          </Text>
          <Text className={`text-center text-base ${isDark ? 'text-[#b0d4e8]' : 'text-slate-600'}`}>
            {statusFilter === 'All' 
              ? 'Add movies from Browse to build your collection'
              : `No movies marked as "${statusFilter}" yet`
            }
          </Text>
        </View>
      )}

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.imdbID}
        renderItem={renderMovie}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom Navigation Bar */}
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
        <TouchableOpacity
          onPress={() => router.push('/genre-stats')}
          className={`py-4 rounded-2xl items-center justify-center ${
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
          <Text className="text-white text-base font-bold">Genre Stats</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
