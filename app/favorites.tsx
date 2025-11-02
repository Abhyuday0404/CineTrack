import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { getFavorites, removeFromFavorites, Movie, initDatabase } from '../services/database';
import { getPosterUrl } from '../services/tmdb';
import { useFocusEffect } from '@react-navigation/native';

export default function FavoritesScreen() {
  const { isDark } = useTheme();
  const router = useRouter();
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize database on mount
    const init = async () => {
      try {
        await initDatabase();
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };
    init();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const favs = await getFavorites();
      setFavorites(favs);
    } catch (err) {
      console.error('Error loading favorites:', err);
    } finally {
      setLoading(false);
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
          title: 'Favorites',
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />,
        }}
      />

      {!loading && favorites.length === 0 && (
        <View className="flex-1 items-center justify-center px-6">
          <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            No Favorites Yet
          </Text>
          <Text className={`text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Add movies to your favorites to see them here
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
