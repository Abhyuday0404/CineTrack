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
        isDark ? 'bg-[#0d3356]' : 'bg-white'
      }`}
      style={{
        shadowColor: isDark ? '#000' : '#0f172a',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.7 : 0.15,
        shadowRadius: 20,
        elevation: 12,
      }}
      activeOpacity={0.85}>
      {posterUrl ? (
        <View className="relative">
          <Image
            source={{ uri: posterUrl }}
            className="w-full h-96"
            resizeMode="cover"
          />
          {/* Overlay gradient at bottom */}
          <View 
            className="absolute bottom-0 left-0 right-0 p-5"
            style={{
              backgroundColor: 'rgba(10, 37, 64, 0.85)',
            }}>
            <Text className="text-white text-2xl font-extrabold mb-1" numberOfLines={2}>
              {movie.Title}
            </Text>
            <View className="flex-row items-center justify-between">
              <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-[#26c6da]/30' : 'bg-indigo-100'}`}>
                <Text className={`text-sm font-bold ${isDark ? 'text-[#4dd0e1]' : 'text-indigo-700'}`}>
                  {movie.Year}
                </Text>
              </View>
              <View
                className={`px-3 py-1 rounded-full ${
                  movie.Type === 'series'
                    ? 'bg-[#26c6da]/30'
                    : movie.Type === 'movie'
                      ? 'bg-[#4dd0e1]/30'
                      : 'bg-slate-600/30'
                }`}>
                <Text className="text-white text-xs font-extrabold uppercase tracking-wide">
                  {movie.Type}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View className={`w-full h-96 items-center justify-center ${isDark ? 'bg-[#0d3356]' : 'bg-slate-200'}`}>
          <Text className="text-5xl mb-2">🎬</Text>
          <Text className={`text-sm ${isDark ? 'text-[#b0d4e8]' : 'text-slate-400'}`}>No Image</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
