# 📊 Genre Statistics Feature

## Overview
The Genre Statistics feature tracks how many movies you've completed per genre, providing insights into your viewing habits.

## Features

### 1. **Automatic Tracking**
- Automatically updates when you:
  - Add movies to your library
  - Change watch status to "Completed"
  - Remove movies from your library

### 2. **Multi-Genre Support**
- Movies with multiple genres (e.g., "Action, Drama, Thriller") are counted for each genre
- Example: "The Dark Knight" (Action, Crime, Drama) contributes to 3 genre counts

### 3. **Visual Progress Bars**
- Color-coded progress indicators:
  - 🟢 **Green** (80%+): You've completed most movies in this genre
  - 🔵 **Blue** (50-79%): Good progress
  - 🟡 **Yellow** (25-49%): Some progress
  - 🔴 **Red** (0-24%): Just getting started

### 4. **Statistics Dashboard**
Displays for each genre:
- Completed count vs. Total count (e.g., "5 / 10")
- Completion percentage (e.g., "50% completed")
- Visual progress bar

### 5. **Summary Section**
Shows overall statistics:
- Total number of genres tracked
- Total completed movies across all genres

## Database Schema

### `genre_stats` Table
```sql
CREATE TABLE genre_stats (
  genre TEXT PRIMARY KEY,
  completed_count INTEGER DEFAULT 0,
  total_count INTEGER DEFAULT 0
);
```

## How It Works

### Data Flow
1. **When adding a movie:**
   - Movie saved to `favorites` table
   - Genres extracted from movie's Genre field
   - Each genre's `total_count` incremented

2. **When changing watch status to "Completed":**
   - Genre stats recalculated
   - `completed_count` incremented for all genres of that movie

3. **When removing a movie:**
   - Genre stats recalculated
   - Counts adjusted based on remaining movies

### Auto-Update Triggers
- `addToFavorites()` - Updates total counts
- `updateWatchStatus()` - Updates completed counts
- `removeFromFavorites()` - Recalculates all counts

## Usage

### Accessing Genre Statistics
1. Navigate to **My Library** (favorites screen)
2. Tap the **"📊 Genre Statistics"** button at the top
3. View your genre completion progress

### Manual Rebuild
If stats seem incorrect:
1. Open Genre Statistics screen
2. Tap **"🔄 Rebuild Statistics"** button
3. Stats will be recalculated from all movies in your library

### Automatic Initialization
- Stats are automatically rebuilt on app startup
- Ensures data consistency after app updates

## API Functions

### `getGenreStats()`
Returns array of genre statistics, sorted by completion count.

```typescript
const stats = await getGenreStats();
// Returns: [
//   { genre: 'Action', completed_count: 12, total_count: 20 },
//   { genre: 'Drama', completed_count: 8, total_count: 15 },
//   ...
// ]
```

### `rebuildGenreStats()`
Completely rebuilds genre statistics from scratch.

```typescript
await rebuildGenreStats();
// Recalculates all genre counts from favorites table
```

### `updateGenreStats(genreString: string)`
Internal function that updates stats for specific genres.

```typescript
// Called automatically by:
// - addToFavorites()
// - updateWatchStatus()
// - removeFromFavorites()
```

## UI Components

### Genre Statistics Screen (`app/genre-stats.tsx`)
- Full-screen statistics dashboard
- Scrollable list of genre cards
- Theme-aware (light/dark mode)
- Loading states and empty states

### Genre Stats Button (in `app/favorites.tsx`)
- Prominent button at top of library screen
- Shows preview text and icon
- Navigates to full statistics screen

## Performance

### Optimization
- Uses indexed queries for fast lookups
- Batch operations for multiple genres
- Cached database connection (singleton pattern)

### Scalability
- Handles movies with multiple genres efficiently
- Stats update incrementally (not full rebuild on each change)
- Manual rebuild available if needed

## Examples

### Example 1: Action Movie Fan
```
Action:     █████████████████░░  85% (17/20 completed)
Thriller:   ██████████████░░░░░  70% (14/20 completed)
Sci-Fi:     █████████░░░░░░░░░░  45% (9/20 completed)
```

### Example 2: Diverse Viewer
```
Drama:      ████████████░░░░░░░  60% (6/10 completed)
Comedy:     ████████████░░░░░░░  60% (6/10 completed)
Horror:     ██████░░░░░░░░░░░░░  30% (3/10 completed)
Romance:    ████░░░░░░░░░░░░░░░  20% (2/10 completed)
```

## Theme Support

### Light Mode
- White background
- Indigo accents
- Clear progress bars

### Dark Mode
- Slate gray background
- Indigo accents
- Softer colors for better readability

## Future Enhancements

Potential additions:
- 📈 **Trend charts** - View completion over time
- 🏆 **Achievements** - Badges for genre milestones
- 🎯 **Goals** - Set targets for each genre
- 📊 **Comparison** - Compare genres side-by-side
- 🔍 **Filtering** - View movies by genre from stats screen
- 📤 **Export** - Share statistics as image

## Technical Details

### Database Migration
- `genre_stats` table created in `initDatabase()`
- No migration needed for existing users
- Auto-populated on first app launch after update

### Error Handling
- Graceful handling of missing genres
- Fallback to empty state if no data
- Console logging for debugging

### Testing
To test the feature:
1. Add movies with different genres
2. Mark some as "Completed"
3. Check Genre Statistics screen
4. Verify counts and percentages are accurate
5. Test rebuild functionality

## Files Modified/Created

### New Files
- `app/genre-stats.tsx` - Genre statistics screen

### Modified Files
- `services/database.ts` - Added genre stats functions and table
- `app/favorites.tsx` - Added genre stats button
- `app/_layout.tsx` - Auto-rebuild stats on startup

## Support

If genre statistics are not updating correctly:
1. Check console for database errors
2. Use "Rebuild Statistics" button in Genre Statistics screen
3. Restart the app to trigger auto-rebuild
4. Verify movies have Genre field populated
