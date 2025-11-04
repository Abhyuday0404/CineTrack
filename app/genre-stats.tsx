import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { getGenreStats, rebuildGenreStats, GenreStat, getGenreSummary, GenreSummary } from '../services/database';
import Svg, { Circle, Text as SvgText, G } from 'react-native-svg';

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
    const chartSize = Math.min(screenWidth - 80, 280);
    const radius = chartSize / 2;
    const centerX = radius;
    const centerY = radius;
    const strokeWidth = 50;

    // Calculate total for percentages
    const total = stats.reduce((sum, stat) => sum + stat.completed_count, 0);
    if (total === 0) return null;

    let currentAngle = -90; // Start from top

    return (
      <View className="items-center mb-6">
        <Svg width={chartSize} height={chartSize}>
          <G>
            {stats.slice(0, 10).map((stat, index) => {
              const percentage = (stat.completed_count / total) * 100;
              const angle = (percentage / 100) * 360;
              const color = chartColors[index % chartColors.length];

              // Calculate arc
              const startAngle = (currentAngle * Math.PI) / 180;
              const endAngle = ((currentAngle + angle) * Math.PI) / 180;

              const startX = centerX + (radius - strokeWidth / 2) * Math.cos(startAngle);
              const startY = centerY + (radius - strokeWidth / 2) * Math.sin(startAngle);

              const endX = centerX + (radius - strokeWidth / 2) * Math.cos(endAngle);
              const endY = centerY + (radius - strokeWidth / 2) * Math.sin(endAngle);

              const largeArcFlag = angle > 180 ? 1 : 0;

              const pathData = [
                `M ${startX} ${startY}`,
                `A ${radius - strokeWidth / 2} ${radius - strokeWidth / 2} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              ].join(' ');

              currentAngle += angle;

              return (
                <Circle
                  key={stat.genre}
                  cx={centerX}
                  cy={centerY}
                  r={radius - strokeWidth / 2}
                  stroke={color}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={`${(angle / 360) * 2 * Math.PI * (radius - strokeWidth / 2)} ${
                    2 * Math.PI * (radius - strokeWidth / 2)
                  }`}
                  strokeDashoffset={
                    -((currentAngle - angle - 90) / 360) * 2 * Math.PI * (radius - strokeWidth / 2)
                  }
                  rotation={0}
                  origin={`${centerX}, ${centerY}`}
                />
              );
            })}
          </G>
          {/* Center text */}
          <SvgText
            x={centerX}
            y={centerY - 10}
            fontSize="32"
            fontWeight="bold"
            fill={isDark ? '#f1f5f9' : '#0f172a'}
            textAnchor="middle"
          >
            {summary?.totalCompletedMovies || 0}
          </SvgText>
          <SvgText
            x={centerX}
            y={centerY + 15}
            fontSize="14"
            fill={isDark ? '#94a3b8' : '#64748b'}
            textAnchor="middle"
          >
            Movies
          </SvgText>
        </Svg>
      </View>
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

      <ScrollView className="flex-1 p-4">
        {/* Header */}
        <View className="mb-6">
          <Text className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Genre Statistics
          </Text>
          <Text className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Visual breakdown of your completed movies by genre
          </Text>
        </View>

        {/* Rebuild Button */}
        <TouchableOpacity
          onPress={handleRebuild}
          disabled={rebuilding}
          className={`mb-6 p-3 rounded-lg ${
            rebuilding ? 'bg-slate-400' : 'bg-indigo-600'
          }`}
        >
          <Text className="text-white text-center font-semibold">
            {rebuilding ? 'Rebuilding Stats...' : '🔄 Rebuild Statistics'}
          </Text>
        </TouchableOpacity>

        {/* Loading State */}
        {loading && (
          <View className="items-center py-8">
            <Text className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Loading statistics...
            </Text>
          </View>
        )}

        {/* No Data State */}
        {!loading && stats.length === 0 && (
          <View className="items-center py-8">
            <Text className={`text-lg mb-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              No genre statistics yet
            </Text>
            <Text className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
              Add movies to your library and mark them as completed
            </Text>
          </View>
        )}

        {/* Pie Chart */}
        {!loading && stats.length > 0 && renderPieChart()}

        {/* Genre Legend */}
        {!loading && stats.length > 0 && (
          <View className="space-y-2 mb-6">
            {stats.slice(0, 10).map((stat, index) => {
              const total = stats.reduce((sum, s) => sum + s.completed_count, 0);
              const percentage = Math.round((stat.completed_count / total) * 100);
              const color = chartColors[index % chartColors.length];

              return (
                <View
                  key={stat.genre}
                  className={`flex-row items-center p-3 rounded-lg ${
                    isDark ? 'bg-slate-800' : 'bg-slate-100'
                  }`}
                >
                  {/* Color indicator */}
                  <View
                    className="w-4 h-4 rounded-full mr-3"
                    style={{ backgroundColor: color }}
                  />
                  
                  {/* Genre name */}
                  <Text
                    className={`flex-1 font-semibold ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {stat.genre}
                  </Text>
                  
                  {/* Count and percentage */}
                  <View className="items-end">
                    <Text
                      className={`text-lg font-bold ${
                        isDark ? 'text-slate-100' : 'text-slate-900'
                      }`}
                    >
                      {stat.completed_count}
                    </Text>
                    <Text
                      className={`text-xs ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {percentage}%
                    </Text>
                  </View>
                </View>
              );
            })}
            {stats.length > 10 && (
              <Text className={`text-center text-sm mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                + {stats.length - 10} more genres
              </Text>
            )}
          </View>
        )}

        {/* Summary Card */}
        {!loading && stats.length > 0 && summary && (
          <View
            className={`mt-6 p-4 rounded-lg ${
              isDark ? 'bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-800' : 'bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200'
            }`}
          >
            <Text
              className={`text-lg font-bold mb-3 ${
                isDark ? 'text-white' : 'text-indigo-900'
              }`}
            >
              📊 Your Viewing Statistics
            </Text>
            
            <View className="space-y-2">
              <View className="flex-row justify-between">
                <Text className={`text-sm ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                  Total genres tracked:
                </Text>
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-indigo-900'}`}>
                  {summary.totalGenres}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className={`text-sm ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                  Unique completed movies:
                </Text>
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-indigo-900'}`}>
                  {summary.totalCompletedMovies}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className={`text-sm ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                  Movies in library:
                </Text>
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-indigo-900'}`}>
                  {summary.totalMoviesInLibrary}
                </Text>
              </View>
              
              {getTopGenre() && (
                <View className="flex-row justify-between mt-2 pt-2 border-t border-indigo-700/30">
                  <Text className={`text-sm ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                    Most watched genre:
                  </Text>
                  <Text className={`text-sm font-bold ${isDark ? 'text-yellow-400' : 'text-indigo-900'}`}>
                    {getTopGenre()!.genre} ({getTopGenre()!.completed_count})
                  </Text>
                </View>
              )}
            </View>
            
            <Text className={`text-xs mt-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              💡 Movies with multiple genres count toward each genre separately
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
