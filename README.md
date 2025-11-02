# Movie Search App - Setup Instructions

## Environment Setup

1. **Get your OMDB API Key:**
   - Go to [http://www.omdbapi.com/apikey.aspx](http://www.omdbapi.com/apikey.aspx)
   - Select "FREE" plan (1,000 daily limit)
   - Enter your email address
   - Check your email for the API key activation link
   - Click the activation link to get your API key

2. **Get your Watchmode API Key:**
   - Go to [https://api.watchmode.com/](https://api.watchmode.com/)
   - Sign up for a free account
   - Get your API key from the dashboard
   - Free tier includes 1,000 requests per day

3. **Configure the environment:**
   - Copy `.env.example` to `.env`
   - Replace `your_api_key_here` with your actual OMDB API key
   - Replace `your_watchmode_api_key_here` with your actual Watchmode API key

4. **Install dependencies:**
   ```bash
   npm install dotenv expo-sqlite
   ```

5. **Run the app:**
   ```bash
   npm start
   ```

## Features

- 🔍 **Movie Search**: Search for movies using OMDB API
- 📱 **Movie Details**: View detailed information including poster, plot, rating, genre, cast, and director
- 📺 **Streaming Availability**: See where to watch movies (Netflix, Prime Video, etc.) with Watchmode API
  - Shows subscription, rental, and purchase options
  - Displays platform names and pricing
  - Country-specific availability (US by default)
  - Offline access with SQLite caching
- ❤️ **Favorites**: Add movies to favorites and store them locally with SQLite
- 🌓 **Dark Mode**: Toggle between light and dark themes

## Streaming Features

The app integrates with Watchmode API to show:
- **Platform Names**: Netflix, Amazon Prime Video, Hulu, Disney+, etc.
- **Availability Types**: Subscription, Rent, Buy, Free
- **Pricing Information**: Shows rental/purchase prices when available
- **Offline Access**: Streaming data is cached in SQLite for offline viewing
- **Direct Links**: Tap on platforms to open in browser

## File Structure

- `.env` - Your API keys (not committed to git)
- `.env.example` - Template for environment variables
- `services/tmdb.ts` - OMDB API integration
- `services/watchmode.ts` - Watchmode API integration for streaming availability
- `services/database.ts` - SQLite database for favorites and streaming sources
- `components/StreamingAvailability.tsx` - Component to display streaming options
- `app/movies.tsx` - Movie search screen
- `app/movie-details.tsx` - Movie details screen with streaming info
- `app/favorites.tsx` - Favorites list screen
