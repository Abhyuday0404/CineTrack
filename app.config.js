require('dotenv').config();

module.exports = {
  expo: {
    name: 'madtheory',
    slug: 'madtheory',
    version: '1.0.0',
    scheme: 'madtheory',
    platforms: ['ios', 'android'],
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-router', 'expo-sqlite'],
    experiments: {
      typedRoutes: true,
      tsconfigPaths: true,
    },
    extra: {
      omdbApiKey: process.env.EXPO_PUBLIC_OMDB_API_KEY,
      watchmodeApiKey: process.env.EXPO_PUBLIC_WATCHMODE_API_KEY,
    },
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
    },
  },
};

