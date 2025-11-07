import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Movie, getPosterUrl } from '../services/tmdb';

interface MovieCardProps {
  movie: Movie;
  onPress: (movie: Movie) => void;
}

export function MovieCard({ movie, onPress }: MovieCardProps) {
  const { isDark } = useTheme();
  const posterUrl = getPosterUrl(movie.Poster);

  return (
    <TouchableOpacity
      onPress={() => onPress(movie)}
      className={`mb-5 rounded-3xl overflow-hidden ${
        isDark ? 'bg-slate-800/80' : 'bg-white'
      }`}
      style={{
        shadowColor: isDark ? '#000' : '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.5 : 0.15,
        shadowRadius: 16,
        elevation: 8,
      }}
      activeOpacity={0.85}>
      {posterUrl ? (
        <View className="relative">
          <Image
            source={{ uri: posterUrl }}
            className="w-full h-72"
            resizeMode="cover"
          />
          {/* Type Badge */}
          <View
            className={`absolute top-3 right-3 px-4 py-2 rounded-full ${
              movie.Type === 'series'
                ? 'bg-purple-600/90'
                : movie.Type === 'movie'
                  ? 'bg-blue-600/90'
                  : 'bg-slate-600/90'
            }`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 4,
            }}>
            <Text className="text-white text-xs font-extrabold uppercase tracking-wide">
              {movie.Type}
            </Text>
          </View>
        </View>
      ) : (
        <View className={`w-full h-72 items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
          <Text className={`text-lg ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>🎬</Text>
          <Text className={`text-sm mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No Image</Text>
        </View>
      )}
      
      <View className="p-5">
        <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={2}>
          {movie.Title}
        </Text>
        
        <View className="flex-row items-center">
          <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-indigo-600/20' : 'bg-indigo-100'}`}>
            <Text className={`text-sm font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
              {movie.Year}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
