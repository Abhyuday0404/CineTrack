const WATCHMODE_API_KEY = process.env.EXPO_PUBLIC_WATCHMODE_API_KEY || '';
const WATCHMODE_BASE_URL = 'https://api.watchmode.com/v1';

export interface StreamingSource {
  source_id: number;
  name: string;
  type: string; // 'sub' | 'rent' | 'buy' | 'free'
  region: string;
  ios_url?: string;
  android_url?: string;
  web_url?: string;
  format?: string;
  price?: number;
  seasons?: number;
  episodes?: number;
}

export interface WatchmodeTitleDetails {
  id: number;
  title: string;
  original_title: string;
  plot_overview: string;
  type: string;
  runtime_minutes: number;
  year: number;
  end_year: number;
  release_date: string;
  imdb_id: string;
  tmdb_id: number;
  tmdb_type: string;
  genres: number[];
  genre_names: string[];
  user_rating: number;
  critic_score: number;
  us_rating: string;
  poster: string;
  backdrop: string;
  original_language: string;
  similar_titles: number[];
  sources: StreamingSource[];
}

export interface WatchmodeTitle {
  id: number;
  title: string;
  year: number;
  imdb_id: string;
  tmdb_id: number;
  type: string;
  sources: StreamingSource[];
}

export interface WatchmodeSearchResult {
  title_results: Array<{
    id: number;
    name: string;
    type: string;
    year: number;
    imdb_id: string;
  }>;
}

/**
 * Search for a title on Watchmode by IMDb ID
 */
export async function searchByImdbId(imdbId: string): Promise<number | null> {
  try {
    const url = `${WATCHMODE_BASE_URL}/search/?apiKey=${WATCHMODE_API_KEY}&search_field=imdb_id&search_value=${imdbId}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Watchmode API error:', response.status, errorText);
      throw new Error(`Failed to search Watchmode: ${response.status}`);
    }
    
    const data: WatchmodeSearchResult = await response.json();
    
    if (data.title_results && data.title_results.length > 0) {
      return data.title_results[0].id;
    }
    
    return null;
  } catch (error) {
    console.error('Error searching Watchmode:', error);
    return null;
  }
}

/**
 * Get title details with streaming sources by Watchmode ID
 */
export async function getTitleDetails(
  watchmodeId: number,
  region: string = 'US'
): Promise<WatchmodeTitleDetails | null> {
  try {
    const url = `${WATCHMODE_BASE_URL}/title/${watchmodeId}/details/?apiKey=${WATCHMODE_API_KEY}&append_to_response=sources`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Watchmode title details API error:', response.status, errorText);
      return null;
    }
    
    const details: WatchmodeTitleDetails = await response.json();
    
    // Filter sources by region
    if (details.sources) {
      details.sources = details.sources.filter(source => 
        source.region.toUpperCase() === region.toUpperCase()
      );
    }
    
    return details;
  } catch (error) {
    console.error('Error fetching title details:', error);
    return null;
  }
}

/**
 * Get streaming sources for a title by Watchmode ID
 */
export async function getStreamingSources(
  watchmodeId: number,
  region: string = 'US'
): Promise<StreamingSource[]> {
  try {
    const url = `${WATCHMODE_BASE_URL}/title/${watchmodeId}/sources/?apiKey=${WATCHMODE_API_KEY}&regions=${region}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Watchmode sources API error:', response.status, errorText);
      return [];
    }
    
    const sources: StreamingSource[] = await response.json();
    return sources;
  } catch (error) {
    console.error('Error fetching streaming sources:', error);
    return [];
  }
}

/**
 * Get streaming availability by IMDb ID (combines search + title details)
 */
export async function getStreamingAvailability(
  imdbId: string,
  region: string = 'US'
): Promise<StreamingSource[]> {
  try {
    // Check if API key is configured
    if (!WATCHMODE_API_KEY || WATCHMODE_API_KEY === 'your_watchmode_api_key_here') {
      console.warn('Watchmode API key not configured');
      return [];
    }

    const watchmodeId = await searchByImdbId(imdbId);
    
    if (!watchmodeId) {
      console.log('No Watchmode ID found for IMDb ID:', imdbId);
      return [];
    }
    
    // Use title details endpoint for better metadata and pricing
    const titleDetails = await getTitleDetails(watchmodeId, region);
    
    if (titleDetails && titleDetails.sources) {
      return titleDetails.sources;
    }
    
    // Fallback to sources endpoint
    const sources = await getStreamingSources(watchmodeId, region);
    return sources;
  } catch (error) {
    console.error('Error getting streaming availability:', error);
    return [];
  }
}

/**
 * Format streaming type for display
 */
export function formatStreamingType(type: string): string {
  switch (type.toLowerCase()) {
    case 'sub':
      return 'Subscription';
    case 'rent':
      return 'Rent';
    case 'buy':
      return 'Buy';
    case 'free':
      return 'Free';
    default:
      return type;
  }
}

/**
 * Get color for streaming type
 */
export function getStreamingTypeColor(type: string): string {
  switch (type.toLowerCase()) {
    case 'sub':
      return '#10b981'; // green
    case 'rent':
      return '#f59e0b'; // amber
    case 'buy':
      return '#3b82f6'; // blue
    case 'free':
      return '#8b5cf6'; // purple
    default:
      return '#6b7280'; // gray
  }
}
