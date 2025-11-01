import { Colors, ColorName } from '../constants/Colors';
import { useTheme } from '../context/ThemeContext';

/**
 * Hook to get a color value based on the current theme
 * @param colorName - The name of the color from the Colors constant
 * @returns The color value for the current theme
 */
export function useThemeColor(colorName: ColorName): string {
  const { theme } = useTheme();
  return Colors[theme][colorName];
}

/**
 * Hook to get multiple color values based on the current theme
 * @param colorNames - Array of color names
 * @returns Object with color names as keys and color values
 */
export function useThemeColors<T extends ColorName>(
  colorNames: T[]
): Record<T, string> {
  const { theme } = useTheme();
  
  return colorNames.reduce((acc, colorName) => {
    acc[colorName] = Colors[theme][colorName];
    return acc;
  }, {} as Record<T, string>);
}
