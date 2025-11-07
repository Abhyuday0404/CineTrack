import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { getGenreStats, rebuildGenreStats, GenreStat, getGenreSummary, GenreSummary } from '../services/database';
import Svg, { Circle, Text as SvgText, G, Path } from 'react-native-svg';

export default function GenreStatsScreen() {
  const { isDark } = useTheme();
  const [stats, setStats] = useState<GenreStat[]>([]);
  const [summary, setSummary] = useState<GenreSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [rebuilding, setRebuilding] = useState(false);

  const chartColors = [
    '#6366f1', // Indigo
    '#8b5cf6', // Purple  
    '#ec4899', // Pink
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#06b6d4', // Cyan
    '#f97316', // Orange
    '#84cc16', // Lime
    '#14b8a6', // Teal
    '#a855f7', // Violet
    '#ef4444', // Red
    '#3b82f6', // Blue
  ];

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const [genreStats, genreSummary] = await Promise.all([
        getGenreStats(),
        getGenreSummary()
      ]);
      setStats(genreStats);
      setSummary(genreSummary);
    } catch (error) {
      console.error('Error loading genre stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRebuild = async () => {
    try {
      setRebuilding(true);
      await rebuildGenreStats();
      await loadStats();
    } catch (error) {
      console.error('Error rebuilding stats:', error);
    } finally {
      setRebuilding(false);
    }
  };

  const getTopGenre = () => {
    if (stats.length === 0) return null;
    return stats[0]; // Already sorted by completed_count DESC
  };

  const renderPieChart = () => {
    if (stats.length === 0) return null;

    const screenWidth = Dimensions.get('window').width;
    const chartSize = Math.min(screenWidth - 80, 300);
    const radius = chartSize / 2;
    const centerX = radius;
    const centerY = radius;
    const pieRadius = radius * 0.75; // Radius for the pie slices

    // Calculate total for percentages
    const total = stats.reduce((sum, stat) => sum + stat.completed_count, 0);
    if (total === 0) return null;

    let currentAngle = -90; // Start from top (12 o'clock position)

    // Helper function to convert polar to cartesian coordinates
    const polarToCartesian = (angle: number, r: number) => {
      const angleInRadians = (angle * Math.PI) / 180;
      return {
        x: centerX + r * Math.cos(angleInRadians),
        y: centerY + r * Math.sin(angleInRadians),
      };
    };

    // Create path for each slice
    const createSlicePath = (startAngle: number, endAngle: number) => {
      const start = polarToCartesian(startAngle, pieRadius);
      const end = polarToCartesian(endAngle, pieRadius);
      const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

      return [
        `M ${centerX} ${centerY}`, // Move to center
        `L ${start.x} ${start.y}`, // Line to start point
        `A ${pieRadius} ${pieRadius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`, // Arc to end point
        'Z', // Close path back to center
      ].join(' ');
    };

    return (
      <View className="items-center mb-8">
        <View 
          className={`p-6 rounded-3xl ${isDark ? 'bg-slate-800/50' : 'bg-white'}`}
          style={{
            shadowColor: isDark ? '#000' : '#0f172a',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: isDark ? 0.4 : 0.1,
            shadowRadius: 16,
            elevation: 8,
          }}>
          <Svg width={chartSize} height={chartSize}>
            <G>
              {stats.slice(0, 12).map((stat, index) => {
                const percentage = (stat.completed_count / total) * 100;
                const angle = (percentage / 100) * 360;
                const color = chartColors[index % chartColors.length];

                const startAngle = currentAngle;
                const endAngle = currentAngle + angle;
                const path = createSlicePath(startAngle, endAngle);

                currentAngle += angle;

                return (
                  <Path
                    key={stat.genre}
                    d={path}
                    fill={color}
                    opacity={0.95}
                  />
                );
              })}
            </G>
            
            {/* Center circle for donut effect */}
            <Circle
              cx={centerX}
              cy={centerY}
              r={pieRadius * 0.5}
              fill={isDark ? '#1e293b' : '#ffffff'}
            />
            
            {/* Center text */}
            <SvgText
              x={centerX}
              y={centerY - 10}
              fontSize="36"
              fontWeight="bold"
              fill={isDark ? '#f1f5f9' : '#0f172a'}
              textAnchor="middle"
            >
              {summary?.totalCompletedMovies || 0}
            </SvgText>
            <SvgText
              x={centerX}
              y={centerY + 20}
              fontSize="16"
              fontWeight="600"
              fill={isDark ? '#94a3b8' : '#64748b'}
              textAnchor="middle"
            >
              Movies
            </SvgText>
          </Svg>
        </View>
      </View>
    );
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <Stack.Screen
        options={{
          title: 'MovieTracker',
          headerStyle: {
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
          },
          headerTintColor: isDark ? '#f1f5f9' : '#0f172a',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
          headerRight: () => <ThemeToggle variant="icon" className="mr-2" />,
          headerShadowVisible: false,
        }}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className={`text-4xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Statistics
          </Text>
          <Text className={`text-base ${isDark ? 'text-pink-400' : 'text-pink-600'} font-medium`}>
            Your watching patterns visualized
          </Text>
        </View>

        {/* Rebuild Button */}
        <View className="px-6 mb-5">
          <TouchableOpacity
            onPress={handleRebuild}
            disabled={rebuilding}
            className={`p-4 rounded-2xl ${
              rebuilding ? 'bg-slate-500' : isDark ? 'bg-indigo-600' : 'bg-indigo-600'
            }`}
            style={!rebuilding ? {
              shadowColor: '#6366f1',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            } : {}}>
            <Text className="text-white text-center font-bold text-base">
              {rebuilding ? '⏳ Rebuilding Stats...' : '🔄 Rebuild Statistics'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Loading State */}
        {loading && (
          <View className="items-center py-12">
            <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Loading statistics...
            </Text>
          </View>
        )}

        {/* No Data State */}
        {!loading && stats.length === 0 && (
          <View className="items-center py-12">
            <Text className="text-6xl mb-4">📊</Text>
            <Text className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              No Statistics Yet
            </Text>
            <Text className={`text-center text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Add movies to your library and mark them as completed to see your genre statistics
            </Text>
          </View>
        )}

        {/* Pie Chart */}
        {!loading && stats.length > 0 && renderPieChart()}

        {/* Genre Legend */}
        {!loading && stats.length > 0 && (
          <View className="px-6">
            <Text className={`text-2xl font-extrabold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Genre Breakdown
            </Text>
            <View className="space-y-3 mb-6">
              {stats.slice(0, 12).map((stat, index) => {
                const total = stats.reduce((sum, s) => sum + s.completed_count, 0);
                const percentage = Math.round((stat.completed_count / total) * 100);
                const color = chartColors[index % chartColors.length];

                return (
                  <View
                    key={stat.genre}
                    className={`flex-row items-center p-4 rounded-2xl ${
                      isDark ? 'bg-slate-800/80' : 'bg-white'
                    }`}
                    style={{
                      shadowColor: isDark ? '#000' : '#0f172a',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: isDark ? 0.3 : 0.08,
                      shadowRadius: 8,
                      elevation: 3,
                    }}
                  >
                    {/* Color indicator */}
                    <View
                      className="w-5 h-5 rounded-full mr-4"
                      style={{ backgroundColor: color }}
                    />
                    
                    {/* Genre name */}
                    <Text
                      className={`flex-1 font-bold text-base ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {stat.genre}
                    </Text>
                    
                    {/* Count and percentage */}
                    <View className="items-end">
                      <Text
                        className={`text-xl font-extrabold ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {stat.completed_count}
                      </Text>
                      <Text
                        className={`text-sm font-semibold ${
                          isDark ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {percentage}%
                      </Text>
                    </View>
                  </View>
                );
              })}
              {stats.length > 12 && (
                <Text className={`text-center text-base font-semibold mt-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  + {stats.length - 12} more genres
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Summary Card */}
        {!loading && stats.length > 0 && summary && (
          <View className="px-6">
            <View
              className={`p-6 rounded-3xl ${
                isDark ? 'bg-indigo-600' : 'bg-indigo-600'
              }`}
              style={{
                shadowColor: '#6366f1',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.35,
                shadowRadius: 16,
                elevation: 10,
              }}
            >
              <Text className="text-white text-2xl font-extrabold mb-5">
                Your Statistics
              </Text>
              
              <View className="space-y-4">
                <View className="flex-row justify-between items-center">
                  <Text className="text-indigo-100 text-base font-medium">
                    Total genres tracked
                  </Text>
                  <Text className="text-white text-xl font-extrabold">
                    {summary.totalGenres}
                  </Text>
                </View>
                
                <View className="flex-row justify-between items-center">
                  <Text className="text-indigo-100 text-base font-medium">
                    Completed movies
                  </Text>
                  <Text className="text-white text-xl font-extrabold">
                    {summary.totalCompletedMovies}
                  </Text>
                </View>
                
                <View className="flex-row justify-between items-center">
                  <Text className="text-indigo-100 text-base font-medium">
                    Total in library
                  </Text>
                  <Text className="text-white text-xl font-extrabold">
                    {summary.totalMoviesInLibrary}
                  </Text>
                </View>
                
                {getTopGenre() && (
                  <View className="flex-row justify-between items-center pt-4 mt-2 border-t border-indigo-400/30">
                    <Text className="text-indigo-100 text-base font-medium">
                      Top genre
                    </Text>
                    <Text className="text-yellow-300 text-xl font-extrabold">
                      {getTopGenre()!.genre} ({getTopGenre()!.completed_count})
                    </Text>
                  </View>
                )}
              </View>
            </View>
            
            <Text className="text-indigo-100/70 text-sm mt-4 text-center">
              💡 Movies with multiple genres count toward each genre
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
