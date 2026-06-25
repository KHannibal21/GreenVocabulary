// app/(tabs)/index.tsx

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Linking,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';
type MapViewType = InstanceType<typeof MapView>;
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import locations, { GreenLocation } from '@/data/locations';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const KYZYLORDA_CENTER = {
  latitude: 44.8488,
  longitude: 65.4823,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};

const MARKER_ANCHOR = { x: 0.5, y: 0.5 };
export const FAVORITES_KEY = '@green_vocab_favorites';

// ==================== CATEGORY CONFIG ====================
const CATEGORY_PRESETS: Record<
  string,
  { emoji: string; colorLight: string; colorDark: string }
> = {
  park: { emoji: '🌳', colorLight: '#4CAF50', colorDark: '#66BB6A' },
  recycling: { emoji: '♻️', colorLight: '#2196F3', colorDark: '#42A5F5' },
  water: { emoji: '💧', colorLight: '#03A9F4', colorDark: '#29B6F6' },
  ecoShop: { emoji: '🛒', colorLight: '#FF9800', colorDark: '#FFA726' },
  communityGarden: { emoji: '🌱', colorLight: '#8BC34A', colorDark: '#9CCC65' },
  renewableEnergy: { emoji: '☀️', colorLight: '#FFC107', colorDark: '#FFCA28' },
  ecoEducation: { emoji: '📚', colorLight: '#9C27B0', colorDark: '#BA68C8' },
  bikeSharing: { emoji: '🚲', colorLight: '#00BCD4', colorDark: '#4DD0E1' },
  organicMarket: { emoji: '🥕', colorLight: '#FF5722', colorDark: '#FF8A65' },
  composting: { emoji: '🍂', colorLight: '#795548', colorDark: '#A1887F' },
  volunteer: { emoji: '🤝', colorLight: '#607D8B', colorDark: '#90A4AE' },
  ecoFriendlyCafe: { emoji: '☕', colorLight: '#FF6F00', colorDark: '#FFA000' },
  waterQuality: { emoji: '💦', colorLight: '#00BFA5', colorDark: '#4DB6AC' },
};

const FALLBACK_PRESET = {
  emoji: '📍',
  colorLight: '#9E9E9E',
  colorDark: '#BDBDBD',
};

type CategoryInfo = {
  emoji: string;
  label: string;
  colorLight: string;
  colorDark: string;
};

const buildCategoryMap = (locs: GreenLocation[]): Map<string, CategoryInfo> => {
  const map = new Map<string, CategoryInfo>();
  locs.forEach(loc => {
    if (!map.has(loc.category)) {
      const preset = CATEGORY_PRESETS[loc.category] || FALLBACK_PRESET;
      map.set(loc.category, {
        emoji: preset.emoji,
        label: loc.category.replace(/([A-Z])/g, ' $1').trim(),
        colorLight: preset.colorLight,
        colorDark: preset.colorDark,
      });
    }
  });
  return map;
};

// ==================== DARK MAP STYLE ====================
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d59563' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d59563' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#263c3f' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#6b9a76' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#38414e' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#212a37' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9ca5b3' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#746855' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#1f2835' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#f3d19c' }],
  },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#2f3948' }],
  },
  {
    featureType: 'transit.station',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d59563' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#17263c' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#515c6d' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#17263c' }],
  },
];

// ==================== CUSTOM MARKER ====================
type CustomMarkerProps = {
  location: GreenLocation;
  categoryInfo: CategoryInfo | undefined;
  isDark: boolean;
  onPress: (loc: GreenLocation) => void;
};

const CustomMarker = memo<CustomMarkerProps>(
  ({ location, categoryInfo, isDark, onPress }) => {
    const bgColor = categoryInfo
      ? isDark
        ? categoryInfo.colorDark
        : categoryInfo.colorLight
      : isDark
      ? '#BDBDBD'
      : '#9E9E9E';

    const emoji = categoryInfo?.emoji || '📍';
    const label = categoryInfo?.label || location.category;

    const handlePress = useCallback(() => onPress(location), [location, onPress]);

    return (
      <Marker
        coordinate={{
          latitude: location.latitude,
          longitude: location.longitude,
        }}
        onPress={handlePress}
        tracksViewChanges={true}
        anchor={MARKER_ANCHOR}
        centerOffset={{ x: 0, y: 0 }}
        calloutOffset={{ x: 0, y: 0 }}
      >
        <View style={markerStyles.container}>
          <View style={[markerStyles.circle, { backgroundColor: bgColor }]}>
            <Text style={markerStyles.emoji}>{emoji}</Text>
          </View>
        </View>

        <Callout tooltip onPress={handlePress}>
          <View style={markerStyles.callout}>
            <ThemedText style={markerStyles.calloutTitle}>
              {location.titleEn}
            </ThemedText>
            <ThemedText style={markerStyles.calloutCategory}>{label}</ThemedText>
          </View>
        </Callout>
      </Marker>
    );
  },
  (prev, next) =>
    prev.location.id === next.location.id &&
    prev.isDark === next.isDark &&
    prev.categoryInfo === next.categoryInfo,
);

const markerStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 5,
  },
  emoji: {
    fontSize: 20,
    textAlign: 'center',
    backgroundColor: 'transparent',
  },
  callout: {
    padding: 8,
    borderRadius: 8,
    maxWidth: 200,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  calloutTitle: {
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 2,
    color: '#1a1a1a',
  },
  calloutCategory: {
    fontSize: 11,
    opacity: 0.7,
    textTransform: 'capitalize',
    color: '#1a1a1a',
  },
});

// ==================== MAIN SCREEN ====================
export default function MapScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const categoryMap = useMemo(() => buildCategoryMap(locations), []);

  // Refs
  const mapRef = useRef<MapViewType>(null);
  const mountedRef = useRef(true);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  // Animated values
  const sheetTranslateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;

  // State
  const [selectedLocation, setSelectedLocation] = useState<GreenLocation | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mapType, setMapType] = useState<'standard' | 'satellite'>('standard');
  const [legendVisible, setLegendVisible] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFavoritesToast, setShowFavoritesToast] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeCategories, setActiveCategories] = useState<Set<string>>(
    new Set(),
  );

  // ==================== EFFECTS ====================

  // Загрузка избранного при фокусе экрана (синхронизация с vocabulary.tsx)
  useFocusEffect(
    useCallback(() => {
      const loadFavorites = async () => {
        try {
          const json = await AsyncStorage.getItem(FAVORITES_KEY);
          if (json) {
            const arr: string[] = JSON.parse(json);
            setFavorites(new Set(arr.map(w => w.toLowerCase())));
          }
        } catch (e) {
          console.warn('Failed to load favorites', e);
        }
      };
      loadFavorites();
    }, []),
  );

  // Активация всех категорий при первом рендере
  useEffect(() => {
    const allCats = new Set([...categoryMap.keys()]);
    setActiveCategories(allCats);
    setIsLoaded(true);
  }, [categoryMap]);

  // Cleanup
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Анимация открытия/закрытия bottom sheet + backdrop
  useEffect(() => {
    if (selectedLocation) {
      // Сброс перед открытием
      sheetTranslateY.setValue(SCREEN_HEIGHT);
      dragY.setValue(0);
      backdropOpacity.setValue(0);

      // Запускаем анимацию
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0.45,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
      ]).start();

      // Сброс скролла после рендера
      setTimeout(() => {
        scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false });
      }, 100);
    } else {
      // Анимация закрытия
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(sheetTranslateY, {
          toValue: SCREEN_HEIGHT,
          duration: 260,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [selectedLocation, sheetTranslateY, backdropOpacity, dragY]);

  // ==================== MEMOIZED VALUES ====================

  const filteredLocations = useMemo(() => {
    if (!isLoaded) return [];
    let result = locations.filter(loc => activeCategories.has(loc.category));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        loc =>
          loc.titleEn.toLowerCase().includes(q) ||
          loc.descriptionEn.toLowerCase().includes(q) ||
          (loc.addressEn && loc.addressEn.toLowerCase().includes(q)) ||
          loc.category.toLowerCase().includes(q) ||
          (loc.vocabulary &&
            loc.vocabulary.some(word => word.toLowerCase().includes(q))),
      );
    }
    return result;
  }, [searchQuery, activeCategories, isLoaded]);

  const legendItems = useMemo(
    () =>
      [...categoryMap.entries()].map(([key, info]) => ({
        key,
        label: info.label,
        emoji: info.emoji,
        color: isDark ? info.colorDark : info.colorLight,
      })),
    [categoryMap, isDark],
  );

  // ==================== HANDLERS ====================

  const handleMarkerPress = useCallback((loc: GreenLocation) => {
    setSelectedLocation(loc);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setSelectedLocation(null);
  }, []);

  const centerOnKyzylorda = useCallback(() => {
    mapRef.current?.animateToRegion(KYZYLORDA_CENTER);
  }, []);

  const toggleMapType = useCallback(() => {
    setMapType(prev => (prev === 'standard' ? 'satellite' : 'standard'));
  }, []);

  const openDirections = useCallback((lat: number, lng: number) => {
    const url = Platform.select({
      ios: `maps:0,0?q=${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}`,
    });
    if (url) Linking.openURL(url);
  }, []);

  const handleOpenDirections = useCallback(() => {
    if (selectedLocation) {
      openDirections(selectedLocation.latitude, selectedLocation.longitude);
    }
  }, [selectedLocation, openDirections]);

  const toggleCategory = useCallback((cat: string) => {
    setActiveCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cat)) {
        if (newSet.size > 1) newSet.delete(cat);
      } else {
        newSet.add(cat);
      }
      return newSet;
    });
  }, []);

  const toggleLegend = useCallback(() => {
    setLegendVisible(prev => !prev);
  }, []);

  const closeLegend = useCallback(() => {
    setLegendVisible(false);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const toggleSaveWord = useCallback((word: string) => {
    const lowerWord = word.toLowerCase();
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(lowerWord)) {
        newSet.delete(lowerWord);
      } else {
        newSet.add(lowerWord);
      }
      // Сохраняем в AsyncStorage сразу
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(newSet))).catch(
        e => console.warn('Failed to save favorites', e),
      );
      return newSet;
    });
    setShowFavoritesToast(true);

    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      if (mountedRef.current) setShowFavoritesToast(false);
    }, 2000);
  }, []);

  const isWordSaved = useCallback(
    (word: string): boolean => favorites.has(word.toLowerCase()),
    [favorites],
  );

  const getCategoryColor = useCallback(
    (cat: string): string => {
      const info = categoryMap.get(cat);
      if (!info) return isDark ? '#BDBDBD' : '#9E9E9E';
      return isDark ? info.colorDark : info.colorLight;
    },
    [categoryMap, isDark],
  );

  const getCategoryEmoji = useCallback(
    (cat: string): string => categoryMap.get(cat)?.emoji || '📍',
    [categoryMap],
  );

  // ==================== PAN RESPONDER (Swipe to dismiss) ====================
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gs) =>
          gs.dy > 8 && Math.abs(gs.dx) < 30,
        onPanResponderGrant: () => {
          sheetTranslateY.stopAnimation();
          dragY.stopAnimation();
          dragY.setValue(0);
        },
        onPanResponderMove: (_, gs) => {
          if (gs.dy > 0) {
            dragY.setValue(gs.dy);
          }
        },
        onPanResponderRelease: (_, gs) => {
          if (gs.dy > 150 || gs.vy > 0.8) {
            // Закрыть
            Animated.timing(dragY, {
              toValue: SCREEN_HEIGHT,
              duration: 220,
              useNativeDriver: true,
            }).start(() => {
              dragY.setValue(0);
              setSelectedLocation(null);
            });
          } else {
            // Вернуть на место
            Animated.spring(dragY, {
              toValue: 0,
              useNativeDriver: true,
              tension: 65,
              friction: 11,
            }).start();
          }
        },
      }),
    [sheetTranslateY, dragY],
  );

  // ==================== EARLY RETURN ====================

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
        <ThemedView style={styles.centered}>
          <ActivityIndicator size="large" color={theme.tint} />
          <ThemedText style={{ marginTop: 12 }}>Loading markers…</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // ==================== RENDER ====================

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
      <ThemedView style={styles.container}>
        {/* ========== MAP ========== */}
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={KYZYLORDA_CENTER}
          mapType={mapType === 'standard' ? 'standard' : 'satellite'}
          customMapStyle={isDark ? darkMapStyle : []}
          showsUserLocation={false}
          showsMyLocationButton={false}
          toolbarEnabled={false}
          onPress={handleCloseSheet}
        >
          {filteredLocations.map(loc => (
            <CustomMarker
              key={loc.id}
              location={loc}
              categoryInfo={categoryMap.get(loc.category)}
              isDark={isDark}
              onPress={handleMarkerPress}
            />
          ))}
        </MapView>

        {/* ========== SEARCH BAR ========== */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.searchContainer}
        >
          <View
            style={[
              styles.searchInputWrapper,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <IconSymbol name="magnifyingglass" size={20} color={theme.icon} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search green places..."
              placeholderTextColor={theme.secondaryText}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery !== '' && (
              <TouchableOpacity
                onPress={clearSearch}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconSymbol
                  name="xmark.circle.fill"
                  size={18}
                  color={theme.icon}
                />
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>

        {/* ========== CATEGORY CHIPS ========== */}
        <View style={styles.categoryFilterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryFilterContent}
          >
            {[...categoryMap.entries()].map(([catKey, info]) => {
              const isActive = activeCategories.has(catKey);
              return (
                <TouchableOpacity
                  key={catKey}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isActive
                        ? getCategoryColor(catKey)
                        : theme.card,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => toggleCategory(catKey)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.filterChipEmoji}>{info.emoji}</Text>
                  <ThemedText
                    style={[
                      styles.filterChipLabel,
                      { color: isActive ? '#FFFFFF' : theme.text },
                    ]}
                  >
                    {info.label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ========== FLOATING BUTTONS ========== */}
        <View style={styles.floatingButtons}>
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: theme.card }]}
            onPress={centerOnKyzylorda}
            accessibilityLabel="Center on Kyzylorda"
          >
            <IconSymbol name="location.fill" size={24} color={theme.tint} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: theme.card }]}
            onPress={toggleMapType}
            accessibilityLabel="Toggle map type"
          >
            <IconSymbol
              name="arrow.triangle.turn.up.right.circle.fill"
              size={24}
              color={theme.tint}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: theme.card }]}
            onPress={toggleLegend}
            accessibilityLabel="Toggle legend"
          >
            <IconSymbol name="ellipsis" size={24} color={theme.tint} />
          </TouchableOpacity>
        </View>

        {/* ========== LEGEND POPUP ========== */}
        {legendVisible && (
          <ThemedView style={[styles.legend, { backgroundColor: theme.card }]}>
            <View style={styles.legendHeader}>
              <ThemedText style={styles.legendTitle}>Map Legend</ThemedText>
              <TouchableOpacity
                onPress={closeLegend}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconSymbol
                  name="xmark.circle.fill"
                  size={20}
                  color={theme.icon}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.legendScroll}>
              {legendItems.map(item => (
                <View key={item.key} style={styles.legendRow}>
                  <Text style={styles.legendEmoji}>{item.emoji}</Text>
                  <View
                    style={[styles.legendDot, { backgroundColor: item.color }]}
                  />
                  <ThemedText style={styles.legendLabel}>{item.label}</ThemedText>
                </View>
              ))}
            </ScrollView>
          </ThemedView>
        )}

        {/* ========== FAVORITES TOAST ========== */}
        {showFavoritesToast && (
          <Animated.View style={[styles.toast, { backgroundColor: theme.tint }]}>
            <ThemedText style={styles.toastText}>
              Saved to My Vocabulary!
            </ThemedText>
          </Animated.View>
        )}

        {/* ========== BOTTOM SHEET (без Modal — 100% рабочий ScrollView) ========== */}
        {selectedLocation && (
          <>
            {/* Backdrop (z-index ниже sheet) */}
            <Animated.View
              style={[styles.backdrop, { opacity: backdropOpacity }]}
            >
              <TouchableOpacity
                style={StyleSheet.absoluteFillObject}
                activeOpacity={1}
                onPress={handleCloseSheet}
                accessibilityRole="button"
                accessibilityLabel="Close location details"
              />
            </Animated.View>

            {/* Bottom Sheet с PanResponder для swipe-to-dismiss */}
            <Animated.View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.card,
                  borderTopColor: getCategoryColor(selectedLocation.category),
                  transform: [
                    {
                      translateY: Animated.add(sheetTranslateY, dragY),
                    },
                  ],
                },
              ]}
            >
              {/* Draggable area (только на handle срабатывает PanResponder) */}
              <View
                style={styles.draggableArea}
                {...panResponder.panHandlers}
              >
                <View
                  style={[styles.handleBar, { backgroundColor: theme.border }]}
                />
              </View>

              {/* Content — ScrollView работает без конфликтов */}
              <ScrollView
                ref={scrollRef}
                style={styles.sheetScroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
                bounces={true}
                scrollEnabled={true}
                nestedScrollEnabled={true}
                keyboardShouldPersistTaps="handled"
                decelerationRate="fast"
                overScrollMode="always"
              >
                {selectedLocation.image ? (
                  <Image
                    source={{ uri: selectedLocation.image }}
                    style={styles.sheetImage}
                    resizeMode="cover"
                    onError={() => console.warn('Image failed to load')}
                  />
                ) : null}

                <View style={styles.sheetTopRow}>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="title" style={styles.sheetTitle}>
                      {selectedLocation.titleEn}
                    </ThemedText>
                    <ThemedText style={styles.sheetSubtitle}>
                      {selectedLocation.addressEn}
                    </ThemedText>
                  </View>
                </View>

                <View
                  style={[
                    styles.sheetCategoryBadge,
                    {
                      backgroundColor: `${getCategoryColor(
                        selectedLocation.category,
                      )}22`,
                    },
                  ]}
                >
                  <Text style={styles.categoryEmoji}>
                    {getCategoryEmoji(selectedLocation.category)}
                  </Text>
                  <ThemedText
                    style={[
                      styles.categoryLabel,
                      { color: getCategoryColor(selectedLocation.category) },
                    ]}
                  >
                    {categoryMap.get(selectedLocation.category)?.label}
                  </ThemedText>
                </View>

                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Description
                </ThemedText>
                <ThemedText style={styles.sheetDescription}>
                  {selectedLocation.descriptionEn}
                </ThemedText>

                {selectedLocation.openHours && (
                  <>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                      Opening Hours
                    </ThemedText>
                    <View
                      style={[
                        styles.infoBox,
                        { backgroundColor: theme.background },
                      ]}
                    >
                      <IconSymbol
                        name="clock.fill"
                        size={16}
                        color={theme.icon}
                        style={styles.infoIcon}
                      />
                      <ThemedText style={styles.infoText}>
                        {selectedLocation.openHours}
                      </ThemedText>
                    </View>
                  </>
                )}

                {selectedLocation.vocabulary &&
                  selectedLocation.vocabulary.length > 0 && (
                    <>
                      <ThemedText type="subtitle" style={styles.sectionTitle}>
                        Green Vocabulary
                      </ThemedText>
                      <View style={styles.vocabList}>
                        {selectedLocation.vocabulary.map(word => {
                          const saved = isWordSaved(word);
                          return (
                            <TouchableOpacity
                              key={word}
                              style={[
                                styles.vocabItem,
                                {
                                  backgroundColor: saved
                                    ? `${theme.tint}22`
                                    : theme.background,
                                  borderColor: saved
                                    ? theme.tint
                                    : 'transparent',
                                },
                              ]}
                              onPress={() => toggleSaveWord(word)}
                              activeOpacity={0.7}
                            >
                              <ThemedText style={styles.vocabText}>
                                {word}
                              </ThemedText>
                              <MaterialIcons
                                name={saved ? 'star' : 'star-outline'}
                                size={16}
                                color={saved ? '#FFD700' : theme.icon}
                                style={{ marginLeft: 6 }}
                              />
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </>
                  )}

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: theme.tint },
                    ]}
                    onPress={handleOpenDirections}
                    activeOpacity={0.8}
                  >
                    <IconSymbol
                      name="arrow.triangle.turn.up.right.circle.fill"
                      size={18}
                      color="#FFFFFF"
                    />
                    <ThemedText style={styles.actionButtonText}>
                      Get Directions
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleCloseSheet}
                  activeOpacity={0.6}
                >
                  <ThemedText style={{ color: theme.secondaryText }}>
                    Close
                  </ThemedText>
                </TouchableOpacity>
              </ScrollView>
            </Animated.View>
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================
const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  map: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  // Search
  searchContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 16 : 10,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    borderWidth: 1,
    paddingHorizontal: 15,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    paddingVertical: 0,
  },

  // Category chips
  categoryFilterContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 80 : 60,
    left: 0,
    right: 0,
    zIndex: 9,
  },
  categoryFilterContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  filterChipLabel: {
    fontSize: 13,
    fontWeight: '500',
  },

  // Floating buttons
  floatingButtons: {
    position: 'absolute',
    right: 16,
    top: Platform.OS === 'ios' ? 130 : 100,
    zIndex: 10,
    gap: 12,
  },
  floatingButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },

  // Legend
  legend: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    borderRadius: 12,
    padding: 16,
    maxHeight: SCREEN_HEIGHT * 0.4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    zIndex: 20,
  },
  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendTitle: {
    fontWeight: '700',
    fontSize: 16,
  },
  legendScroll: {
    maxHeight: SCREEN_HEIGHT * 0.3,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  legendLabel: {
    fontSize: 14,
  },

  // Toast
  toast: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 80,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    zIndex: 100,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 6,
  },
  toastText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // ==================== BOTTOM SHEET ====================
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    zIndex: 999,
    elevation: 999,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: SCREEN_HEIGHT * 0.85,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 4,
    zIndex: 1000,
    elevation: 1000,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 12,
    // НЕ используем overflow: 'hidden' — это ломает ScrollView на Android
  },
  draggableArea: {
    alignItems: 'center',
    paddingVertical: 12,
    // Только эта зона реагирует на swipe
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  sheetScroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sheetImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#e0e0e0',
  },
  sheetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  sheetSubtitle: {
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  sheetCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 16,
  },
  categoryEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  sheetDescription: {
    fontSize: 15,
    lineHeight: 22,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  infoIcon: {
    marginRight: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  vocabList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  vocabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  vocabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actionRow: {
    marginTop: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
});