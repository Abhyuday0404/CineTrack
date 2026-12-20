# CineTrack

A mobile app for searching movies, tracking what you've watched and seeing where to stream it. Built with Expo and React Native.

## Features

- **Search and details:** plot, cast, rating and poster from the OMDb API
- **Where to watch:** subscription, rental and purchase options from Watchmode, cached in SQLite
- **Library:** save movies, set a watch status and organise them with tags
- **Genre stats:** completed and total movies for each genre
- **Light and dark themes**

## Stack

TypeScript, React Native, Expo Router, NativeWind, SQLite (`expo-sqlite`)

## Run it

You need free API keys from [OMDb](http://www.omdbapi.com/apikey.aspx) and [Watchmode](https://api.watchmode.com/).

```bash
git clone https://github.com/Abhyuday0404/CineTrack.git
cd CineTrack
npm install
cp .env.example .env    # then add your keys
npm start
```

## Where things are

| Path | Contents |
| :-- | :-- |
| `app/` | Screens: search, details, favorites, genre stats |
| `components/` | Movie cards, tags, streaming availability, theme toggle |
| `services/` | OMDb and Watchmode clients, SQLite database |

Feature notes: [tags](TAGS_FEATURE.md) and [genre statistics](GENRE_STATS_FEATURE.md).
