/**
 * Green Vocabulary – Environmental Map of Kyzylorda
 * Custom theme with eco-friendly colors, category accents, and platform fonts.
 */

import { Platform } from 'react-native';

// ---- Base palette ----
const tintColorLight = '#2E7D32'; // Deep green
const tintColorDark = '#81C784'; // Soft green for dark mode

export const Colors = {
  light: {
    text: '#1B3A1B',
    secondaryText: '#4A6B4A',
    background: '#F1F8E9', // Very pale green
    card: '#FFFFFF',
    border: '#C8E6C9',
    tint: tintColorLight,
    icon: '#4A6B4A',
    tabIconDefault: '#81A181',
    tabIconSelected: tintColorLight,
    // Accent colors for map categories
    park: '#4CAF50',
    recycling: '#2196F3',
    water: '#03A9F4',
    ecoShop: '#FF9800',
    danger: '#D32F2F',
    success: '#388E3C',
  },
  dark: {
    text: '#E8F5E9',
    secondaryText: '#A5D6A7',
    background: '#0D1B0D',
    card: '#1B3A1B',
    border: '#2E4A2E',
    tint: tintColorDark,
    icon: '#81A181',
    tabIconDefault: '#4A6B4A',
    tabIconSelected: tintColorDark,
    park: '#66BB6A',
    recycling: '#42A5F5',
    water: '#29B6F6',
    ecoShop: '#FFA726',
    danger: '#EF5350',
    success: '#66BB6A',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});