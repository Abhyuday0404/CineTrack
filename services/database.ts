import * as SQLite from 'expo-sqlite';
import { StreamingSource } from './watchmode';

export type WatchStatus = 'To Watch' | 'Watching' | 'Completed' | 'Dropped';

export interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Plot: string;
  Poster: string;
  Genre: string;
  imdbRating: string;
  Runtime: string;
  Director: string;
  Actors: string;
  watchStatus?: WatchStatus;
}

export interface StoredStreamingSource {
  id?: number;
  imdbID: string;
  source_id: number;
  name: string;
  type: string;
  region: string;
  web_url?: string;
  price?: number;
  updated_at?: string;
}

let db: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrateDatabase(database: SQLite.SQLiteDatabase) {
  try {
    // Check if old table exists with 'id' column
    const tableInfo = await database.getAllAsync<{ name: string }>(
      "PRAGMA table_info(favorites)"
    );
    
    const hasOldSchema = tableInfo.some(col => col.name === 'id');
    const hasWatchStatus = tableInfo.some(col => col.name === 'watchStatus');
    
    if (hasOldSchema) {
      console.log('Migrating database from old schema to new schema...');
      
      // Drop the old table
      await database.execAsync(`DROP TABLE IF EXISTS favorites;`);
      
      // Create new table with correct schema
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS favorites (
          imdbID TEXT PRIMARY KEY,
          Title TEXT NOT NULL,
          Year TEXT,
          Plot TEXT,
          Poster TEXT,
          Genre TEXT,
          imdbRating TEXT,
          Runtime TEXT,
          Director TEXT,
          Actors TEXT,
          watchStatus TEXT DEFAULT 'To Watch',
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
      
      console.log('Database migration completed successfully');
    } else if (!hasWatchStatus && tableInfo.length > 0) {
      // Add watchStatus column to existing table
      console.log('Adding watchStatus column to existing table...');
      await database.execAsync(`
        ALTER TABLE favorites ADD COLUMN watchStatus TEXT DEFAULT 'To Watch';
      `);
      console.log('watchStatus column added successfully');
    }
  } catch (error) {
    console.error('Migration error:', error);
  }
}

export async function initDatabase() {
  // If database already initialized, return it
  if (db) return db;
  
  // If initialization is in progress, wait for it
  if (initPromise) return initPromise;
  
  // Start new initialization
  initPromise = (async () => {
    try {
      const database = await SQLite.openDatabaseAsync('movies.db');
      
      // Check and migrate if needed
      await migrateDatabase(database);
      
      // Create favorites table
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS favorites (
          imdbID TEXT PRIMARY KEY,
          Title TEXT NOT NULL,
          Year TEXT,
          Plot TEXT,
          Poster TEXT,
          Genre TEXT,
          imdbRating TEXT,
          Runtime TEXT,
          Director TEXT,
          Actors TEXT,
          watchStatus TEXT DEFAULT 'To Watch',
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
      
      // Create streaming sources table
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS streaming_sources (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          imdbID TEXT NOT NULL,
          source_id INTEGER,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          region TEXT NOT NULL,
          web_url TEXT,
          price REAL,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (imdbID) REFERENCES favorites(imdbID) ON DELETE CASCADE
        );
      `);
      
      // Create index for faster queries
      await database.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_streaming_imdbID ON streaming_sources(imdbID);
      `);
      
      console.log('Database initialized successfully');
      db = database;
      return database;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      initPromise = null; // Reset so it can be retried
      throw error;
    }
  })();
  
  return initPromise;
}

export async function addToFavorites(movie: Movie) {
  const database = await initDatabase();
  
  await database.runAsync(
    `INSERT OR REPLACE INTO favorites (imdbID, Title, Year, Plot, Poster, Genre, imdbRating, Runtime, Director, Actors, watchStatus)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      movie.imdbID,
      movie.Title,
      movie.Year,
      movie.Plot,
      movie.Poster,
      movie.Genre,
      movie.imdbRating,
      movie.Runtime,
      movie.Director,
      movie.Actors,
      movie.watchStatus || 'To Watch',
    ]
  );
}

export async function removeFromFavorites(imdbID: string) {
  const database = await initDatabase();
  await database.runAsync('DELETE FROM favorites WHERE imdbID = ?', [imdbID]);
}

export async function isFavorite(imdbID: string): Promise<boolean> {
  try {
    const database = await initDatabase();
    const result = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM favorites WHERE imdbID = ?',
      [imdbID]
    );
    return (result?.count ?? 0) > 0;
  } catch (error) {
    console.error('Error checking favorite status:', error);
    return false;
  }
}

export async function getFavorites(statusFilter?: WatchStatus): Promise<Movie[]> {
  const database = await initDatabase();
  
  if (statusFilter) {
    const favorites = await database.getAllAsync<Movie>(
      'SELECT * FROM favorites WHERE watchStatus = ? ORDER BY added_at DESC',
      [statusFilter]
    );
    return favorites;
  }
  
  const favorites = await database.getAllAsync<Movie>('SELECT * FROM favorites ORDER BY added_at DESC');
  return favorites;
}

export async function updateWatchStatus(imdbID: string, status: WatchStatus): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    'UPDATE favorites SET watchStatus = ? WHERE imdbID = ?',
    [status, imdbID]
  );
}

export async function getWatchStatus(imdbID: string): Promise<WatchStatus | null> {
  try {
    const database = await initDatabase();
    const result = await database.getFirstAsync<{ watchStatus: WatchStatus }>(
      'SELECT watchStatus FROM favorites WHERE imdbID = ?',
      [imdbID]
    );
    return result?.watchStatus || null;
  } catch (error) {
    console.error('Error getting watch status:', error);
    return null;
  }
}

// Streaming sources functions
export async function saveStreamingSources(
  imdbID: string,
  sources: StreamingSource[]
): Promise<void> {
  const database = await initDatabase();
  
  // Delete existing sources for this movie
  await database.runAsync('DELETE FROM streaming_sources WHERE imdbID = ?', [imdbID]);
  
  // Insert new sources
  for (const source of sources) {
    await database.runAsync(
      `INSERT INTO streaming_sources (imdbID, source_id, name, type, region, web_url, price)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        imdbID,
        source.source_id,
        source.name,
        source.type,
        source.region,
        source.web_url || null,
        source.price || null,
      ]
    );
  }
}

export async function getStreamingSources(
  imdbID: string,
  region: string = 'IN'
): Promise<StoredStreamingSource[]> {
  try {
    const database = await initDatabase();
    const sources = await database.getAllAsync<StoredStreamingSource>(
      'SELECT * FROM streaming_sources WHERE imdbID = ? AND region = ? ORDER BY type, name',
      [imdbID, region]
    );
    return sources;
  } catch (error) {
    console.error('Error getting streaming sources:', error);
    return [];
  }
}

export async function clearOldStreamingSources(daysOld: number = 7): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    `DELETE FROM streaming_sources WHERE updated_at < datetime('now', '-${daysOld} days')`
  );
}

export async function clearStreamingSourcesByRegion(region: string): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    'DELETE FROM streaming_sources WHERE region = ?',
    [region]
  );
}

export async function clearAllStreamingSources(): Promise<void> {
  const database = await initDatabase();
  await database.runAsync('DELETE FROM streaming_sources');
  console.log('All streaming sources cleared from database');
}
