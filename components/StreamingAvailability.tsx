import React from 'react';
import { View, Text, TouchableOpacity, Linking, ScrollView } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { StreamingSource, formatStreamingType, getStreamingTypeColor } from '../services/watchmode';

interface StreamingAvailabilityProps {
  sources: StreamingSource[];
  region?: string;
}

export function StreamingAvailability({ sources, region = 'US' }: StreamingAvailabilityProps) {
  const { isDark } = useTheme();

  // Get currency symbol based on region
  const getCurrencySymbol = (region: string) => {
    switch (region.toUpperCase()) {
      case 'IN':
        return '₹';
      case 'US':
        return '$';
      case 'GB':
        return '£';
      case 'EU':
      case 'DE':
      case 'FR':
      case 'ES':
      case 'IT':
        return '€';
      case 'JP':
        return '¥';
      case 'AU':
        return 'A$';
      case 'CA':
        return 'C$';
      default:
        return '$';
    }
  };

  const currencySymbol = getCurrencySymbol(region);

  if (sources.length === 0) {
    return (
      <View className="mb-6">
        <Text className={`text-xl font-bold mb-3 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          Where to Watch
        </Text>
        <View className={`p-4 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <Text className={`text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Streaming info not available for this title
          </Text>
          <Text className={`text-xs text-center mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Check back later for updates
          </Text>
        </View>
      </View>
    );
  }

  // Group sources by type and consolidate duplicates
  const groupedSources = sources.reduce((acc, source) => {
    const type = source.type.toLowerCase();
    if (!acc[type]) {
      acc[type] = [];
    }
    
    // Check if this source (by name and format) already exists in this type group
    const existingIndex = acc[type].findIndex(
      s => s.name === source.name && s.format === source.format
    );
    
    if (existingIndex >= 0) {
      // If duplicate exists, keep the one with more info or lower price
      const existing = acc[type][existingIndex];
      if (!existing.price || (source.price && source.price < existing.price)) {
        acc[type][existingIndex] = source;
      }
    } else {
      acc[type].push(source);
    }
    
    return acc;
  }, {} as Record<string, StreamingSource[]>);

  const handleSourcePress = (source: StreamingSource) => {
    const url = source.web_url || source.ios_url || source.android_url;
    if (url) {
      Linking.openURL(url).catch((err) => console.error('Error opening URL:', err));
    }
  };

  return (
    <View>
      <View className="flex-row items-center justify-between mb-3">
        <Text className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          Where to Watch
        </Text>
        <View className={`px-2 py-1 rounded ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
          <Text className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {region}
          </Text>
        </View>
      </View>

      {Object.entries(groupedSources).map(([type, typeSources]) => (
        <View key={type} className="mb-4">
          <View className="flex-row items-center mb-2">
            <View
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: getStreamingTypeColor(type) }}
            />
            <Text className={`text-lg font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {formatStreamingType(type)}
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-2">
            {typeSources.map((source, index) => (
              <TouchableOpacity
                key={`${source.source_id}-${index}`}
                onPress={() => handleSourcePress(source)}
                className={`px-4 py-2 rounded-lg ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                } border`}
                disabled={!source.web_url && !source.ios_url && !source.android_url}>
                <View>
                  <Text className={`font-medium ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                    {source.name}
                  </Text>
                  {source.format && (
                    <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      {source.format.toUpperCase()}
                    </Text>
                  )}
                  {source.price && source.price > 0 && (
                    <Text className={`text-xs mt-1 font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {currencySymbol}{source.price.toFixed(2)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <Text className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
        Tap on a platform to open in browser
      </Text>
    </View>
  );
}
