/**
 * Cross‑platform icon component.
 * SF Symbols on iOS, MaterialIcons on Android/web.
 * Mapping covers all icons required by the Green Vocabulary app.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

type IconMapping = Record<string, ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // ====================
  // TAB BAR
  // ====================
  'house.fill': 'home',
  'map.fill': 'map',
  'book.fill': 'menu-book',
  'questionmark.circle.fill': 'quiz',

  // ====================
  // MAP ACTIONS
  // ====================
  'location.fill': 'my-location',
  'location': 'near-me',
  'magnifyingglass': 'search',
  'plus.circle.fill': 'add-circle',
  'arrow.triangle.turn.up.right.circle.fill': 'directions',
  'arrow.left.circle.fill': 'arrow-back',
  'arrow.right.circle.fill': 'arrow-forward',

  // ====================
  // VOCABULARY & FAVORITES
  // ====================
  'textformat.abc': 'text-fields',
  'speaker.wave.2.fill': 'volume-up',
  'speaker.wave.1.fill': 'volume-down',
  'speaker.slash.fill': 'volume-off',
  'star.fill': 'star',           // ✅ Золотая звезда (избранное)
  'star': 'star-border',         // ✅ Пустая звезда (не избранное)
  'star.slash': 'star-outline',  // ✅ Зачёркнутая звезда (удалить из избранного)
  'bookmark.fill': 'bookmark',
  'bookmark': 'bookmark-border',
  'heart.fill': 'favorite',
  'heart': 'favorite-border',

  // ====================
  // QUIZ & LEARNING
  // ====================
  'checkmark.circle.fill': 'check-circle',
  'xmark.circle.fill': 'cancel',
  'lightbulb.fill': 'lightbulb',
  'lightbulb': 'lightbulb-outline',
  'exclamationmark.triangle.fill': 'warning',
  'info.circle.fill': 'info',

  // ====================
  // NAVIGATION & UI
  // ====================
  'chevron.left': 'chevron-left',
  'chevron.right': 'chevron-right',
  'chevron.up': 'expand-less',
  'chevron.down': 'expand-more',
  'ellipsis': 'more-horiz',
  'ellipsis.vertical': 'more-vert',
  'gear': 'settings',
  'gearshape.fill': 'tune',
  'slider.horizontal.3': 'tune',
  'xmark': 'close',
  'checkmark': 'check',
  'plus': 'add',
  'minus': 'remove',
  'trash': 'delete',
  'trash.fill': 'delete-forever',
  'pencil': 'edit',
  'square.and.pencil': 'edit',
  'shareplay': 'share',
  'square.and.arrow.up': 'upload',
  'square.and.arrow.down': 'download',

  // ====================
  // ECO & NATURE ICONS (для категорий)
  // ====================
  'leaf.fill': 'eco',
  'leaf': 'eco',
  'drop.fill': 'water',
  'drop': 'water-drop',
  'sun.max.fill': 'wb-sunny',
  'sun.max': 'wb-sunny',
  'cloud.fill': 'cloud',
  'cloud': 'cloud-queue',
  'wind': 'air',
  'recycle': 'recycling',
  'bolt.fill': 'flash-on',
  'bolt': 'flash-off',
  'battery.100': 'battery-full',
  'battery.25': 'battery-20',
  'tree.fill': 'park',
  'tree': 'park',
  'flower': 'local-florist',
  'apple': 'restaurant', // для органик-маркетов
  'cart.fill': 'shopping-cart',
  'cart': 'shopping-basket',
  'bag.fill': 'local-grocery-store',
  'bag': 'shopping-bag',
  'bicycle': 'pedal-bike',
  'person.fill': 'person',
  'person.2.fill': 'people',
  'building.2.fill': 'account-balance',
  'building.columns': 'account-balance',

  // ====================
  // WATER & RIVER
  // ====================
  'waveform.path.ecg': 'waves',
  'water.waves': 'waves',
  'drop.triangle.fill': 'water-drop',
  'thermometer.sun.fill': 'thermostat',
  'gauge.medium': 'speed',

  // ====================
  // ENERGY & TECH
  // ====================
  'solarpanel.fill': 'solar-power',
  'windsock': 'airplanemode-active', // условно для ветра
  'plug.fill': 'power',
  'cpu.fill': 'memory',
  'display': 'tv',
  'iphone': 'smartphone',

  // ====================
  // SOCIAL & COMMUNITY
  // ====================
  'hand.thumbsup.fill': 'thumb-up',
  'hand.thumbsup': 'thumb-up-off-alt',
  'hand.wave.fill': 'emoji-emotions',
  'bubble.left.fill': 'chat',
  'bubble.right.fill': 'forum',
  'person.badge.plus': 'person-add',
  'person.crop.circle.badge.plus': 'person-add',

  // ====================
  // TIME & SCHEDULE
  // ====================
  'clock.fill': 'schedule',
  'clock': 'access-time',
  'calendar': 'calendar-today',
  'calendar.badge.clock': 'event',

  // ====================
  // ALERTS & STATUS
  // ====================
  'exclamationmark.circle.fill': 'error',
  'checkmark.seal.fill': 'verified',
  'lock.fill': 'lock',
  'lock.open.fill': 'lock-open',
  'eye': 'visibility',
  'eye.slash': 'visibility-off',
  'shield.fill': 'security',
  'bell.fill': 'notifications',
  'bell.slash.fill': 'notifications-off',

  // ====================
  // MEDIA & PLAYBACK
  // ====================
  'play.fill': 'play-arrow',
  'play': 'play-circle-outline',
  'pause.fill': 'pause',
  'stop.fill': 'stop',
  'forward.fill': 'fast-forward',
  'backward.fill': 'fast-rewind',
  'repeat': 'repeat',
  'shuffle': 'shuffle',

  // ====================
  // UTILITIES
  // ====================
  'circle.fill': 'lens',
  'circle': 'panorama-fish-eye',
  'square.fill': 'stop',
  'square': 'stop',
  'rectangle.fill': 'crop-landscape',
  'rectangle': 'crop-portrait',
  'line.3.horizontal': 'menu',
  'line.3.horizontal.decrease': 'menu-open',
  'grid': 'grid-on',
  'list.bullet': 'list',
  'list.dash': 'format-list-bulleted',
  'tablecells': 'view-module',
  'magnifyingglass.circle.fill': 'search',
  'pin.fill': 'push-pin',
  'pin': 'keep',
  'flag.fill': 'flag',
  'flag': 'outlined-flag',

  // ====================
  // COLORS & THEMES
  // ====================
  'paintbrush.fill': 'brush',
  'eyedropper': 'colorize',
  'circle.lefthalf.fill': 'contrast',
  'moon.fill': 'nightlight',
  'sun.min.fill': 'brightness-low',
} as const;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const materialName = MAPPING[name] as ComponentProps<typeof MaterialIcons>['name'];
  if (!materialName) {
    // В режиме разработки показываем предупреждение
    if (__DEV__) {
      console.warn(`⚠️ Icon mapping not found for "${name}", falling back to "help".`);
    }
    return <MaterialIcons color={color} size={size} name="help" style={style} />;
  }
  return <MaterialIcons color={color} size={size} name={materialName} style={style} />;
}

// 🔥 Экспортируем типы для удобства в других файлах
export type { IconSymbolName };