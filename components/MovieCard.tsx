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
      className={`mb-4 rounded-xl overflow-hidden ${
        isDark ? 'bg-slate-800' : 'bg-white'
      } shadow-md`}
      activeOpacity={0.7}>
      {posterUrl ? (
        <View className="relative">
          <Image
            source={{ uri: posterUrl }}
            className="w-full h-64"
            resizeMode="cover"
          />
          {/* Type Badge */}
          <View
            className={`absolute top-2 right-2 px-3 py-1 rounded-full ${
              movie.Type === 'series'
                ? 'bg-purple-600'
                : movie.Type === 'movie'
                  ? 'bg-blue-600'
                  : 'bg-slate-600'
            }`}>
            <Text className="text-white text-xs font-bold uppercase">
              {movie.Type}
            </Text>
          </View>
        </View>
      ) : (
        <View className={`w-full h-64 items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
          <Text className={isDark ? 'text-slate-400' : 'text-slate-500'}>No Image</Text>
        </View>
      )}
      
      <View className="p-4">
        <Text className={`text-lg font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`} numberOfLines={1}>
          {movie.Title}
        </Text>
        
        <Text className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          {movie.Year}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
