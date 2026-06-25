// app/(tabs)/vocabulary.tsx

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import vocabulary, { VocabularyWord, categories } from '@/data/vocabulary';

const FAVORITES_KEY = '@green_vocab_favorites';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Цвета и эмодзи для категорий
const CATEGORY_COLORS: Record<
  string,
  { light: string; dark: string; emoji: string }
> = {
  ecology: { light: '#4CAF50', dark: '#66BB6A', emoji: '🌿' },
  conservation: { light: '#2E7D32', dark: '#4CAF50', emoji: '🛡️' },
  pollution: { light: '#E53935', dark: '#EF5350', emoji: '🏭' },
  waste: { light: '#FF9800', dark: '#FFA726', emoji: '♻️' },
  climate: { light: '#1976D2', dark: '#42A5F5', emoji: '🌡️' },
  energy: { light: '#FFC107', dark: '#FFCA28', emoji: '⚡' },
  water: { light: '#03A9F4', dark: '#29B6F6', emoji: '💧' },
  general: { light: '#9C27B0', dark: '#BA68C8', emoji: '📖' },
};

type FilterMode = 'all' | 'favorites' | string;

export default function VocabularyScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  // ==================== STATE ====================
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [savingWord, setSavingWord] = useState<string | null>(null);

  // ==================== REFS ====================
  const mountedRef = useRef(true);
  const sheetTranslateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  // ==================== EFFECTS ====================

  // Загрузка избранного при фокусе экрана (синхронизация с картой)
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);
        try {
          const json = await AsyncStorage.getItem(FAVORITES_KEY);
          if (json) {
            const arr: string[] = JSON.parse(json);
            setSavedWords(new Set(arr.map(w => w.toLowerCase())));
          } else {
            setSavedWords(new Set());
          }
        } catch (e) {
          console.warn('Failed to load favorites', e);
          setSavedWords(new Set());
        } finally {
          setLoading(false);
        }
      };
      load();
    }, []),
  );

  // Cleanup при unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      Speech.stop(); // Остановить озвучку при уходе с экрана
    };
  }, []);

  // Анимация открытия/закрытия модалки
  useEffect(() => {
    if (selectedWord) {
      // Сброс перед открытием
      sheetTranslateY.setValue(SCREEN_HEIGHT);
      dragY.setValue(0);
      backdropOpacity.setValue(0);

      // Запуск анимации
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0.5,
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
  }, [selectedWord, sheetTranslateY, backdropOpacity, dragY]);

  // ==================== HANDLERS ====================

  const saveFavoritesToStorage = useCallback(async (newSet: Set<string>) => {
    try {
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(Array.from(newSet)),
      );
    } catch (e) {
      console.warn('Failed to save favorites', e);
    }
  }, []);

  const toggleFavorite = useCallback(
    async (word: string) => {
      setSavingWord(word);
      const lowerWord = word.toLowerCase();
      const newSet = new Set(savedWords);
      const wasSaved = newSet.has(lowerWord);

      if (wasSaved) {
        newSet.delete(lowerWord);
      } else {
        newSet.add(lowerWord);
      }

      setSavedWords(newSet);
      await saveFavoritesToStorage(newSet);

      // Haptic feedback (лёгкая вибрация)
      if (Platform.OS !== 'web') {
        try {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) {
          // ignore
        }
      }

      setTimeout(() => {
        if (mountedRef.current) setSavingWord(null);
      }, 300);
    },
    [savedWords, saveFavoritesToStorage],
  );

  const isWordSaved = useCallback(
    (word: string): boolean => savedWords.has(word.toLowerCase()),
    [savedWords],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedWord(null);
  }, []);

  const getCategoryColor = useCallback(
    (cat: string) => {
      const colors = CATEGORY_COLORS[cat] || {
        light: '#9E9E9E',
        dark: '#BDBDBD',
        emoji: '📍',
      };
      return isDark ? colors.dark : colors.light;
    },
    [isDark],
  );

  const getCategoryEmoji = useCallback((cat: string) => {
    return CATEGORY_COLORS[cat]?.emoji || '📍';
  }, []);

  // ==================== SPEECH ====================

  const speak = useCallback((text: string, rate: number = 0.9) => {
    Speech.stop(); // Остановить предыдущую озвучку
    Speech.speak(text, {
      language: 'en-US',
      pitch: 1.0,
      rate,
    });
  }, []);

  const speakWord = useCallback(
    (word: string) => speak(word, 0.9),
    [speak],
  );

  const speakDefinition = useCallback(
    (definition: string) => speak(definition, 0.85),
    [speak],
  );

  const speakExample = useCallback(
    (example: string) => speak(example, 0.88),
    [speak],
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
            Animated.timing(dragY, {
              toValue: SCREEN_HEIGHT,
              duration: 220,
              useNativeDriver: true,
            }).start(() => {
              dragY.setValue(0);
              setSelectedWord(null);
            });
          } else {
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

  // ==================== MEMOIZED VALUES ====================

  const filteredWords = useMemo((): VocabularyWord[] => {
    let result = vocabulary;

    if (filterMode === 'favorites') {
      result = result.filter(v => savedWords.has(v.word.toLowerCase()));
    } else if (filterMode !== 'all') {
      result = result.filter(v => v.category === filterMode);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        v =>
          v.word.toLowerCase().includes(q) ||
          v.definition.toLowerCase().includes(q) ||
          v.example.toLowerCase().includes(q) ||
          v.transcription.toLowerCase().includes(q),
      );
    }

    return result;
  }, [filterMode, searchQuery, savedWords]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
      all: vocabulary.length,
      favorites: vocabulary.filter(v => savedWords.has(v.word.toLowerCase()))
        .length,
    };
    vocabulary.forEach(v => {
      c[v.category] = (c[v.category] || 0) + 1;
    });
    return c;
  }, [savedWords]);

  const chips = useMemo(() => {
    return [
      { key: 'all', label: 'All', emoji: '📚', count: counts.all },
      {
        key: 'favorites',
        label: 'Favorites',
        emoji: '⭐',
        count: counts.favorites,
      },
      ...categories
        .filter(c => c.key !== 'all')
        .map(c => ({
          key: c.key,
          label: c.label,
          emoji: getCategoryEmoji(c.key),
          count: counts[c.key] || 0,
        })),
    ];
  }, [counts, getCategoryEmoji]);

  const emptyMessage = useMemo(() => {
    if (loading) return null;
    if (filterMode === 'favorites') {
      return {
        emoji: '⭐',
        title: 'No favorites yet',
        subtitle: 'Tap the star on any word to save it to your favorites',
      };
    }
    if (searchQuery.trim()) {
      return {
        emoji: '🔍',
        title: 'No results found',
        subtitle: 'Try searching with different keywords',
      };
    }
    return {
      emoji: '📖',
      title: 'No words in this category',
      subtitle: 'Try another category',
    };
  }, [loading, filterMode, searchQuery]);

  // ==================== CARD RENDERER ====================

  const renderWordCard = useCallback(
    ({ item }: { item: VocabularyWord }) => {
      const color = getCategoryColor(item.category);
      const saved = isWordSaved(item.word);

      return (
        <TouchableOpacity
          style={[
            styles.wordCard,
            {
              backgroundColor: theme.card,
              borderLeftColor: color,
              ...(saved && {
                backgroundColor: isDark ? '#1e2a20' : '#f0f8f0',
              }),
            },
          ]}
          onPress={() => setSelectedWord(item)}
          activeOpacity={0.7}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.cardTitleBlock}>
              <View style={styles.titleRow}>
                <ThemedText type="title" style={styles.wordText}>
                  {item.word}
                </ThemedText>
                {saved && (
                  <View style={styles.savedBadge}>
                    <Text style={styles.savedBadgeEmoji}>⭐</Text>
                  </View>
                )}
              </View>
              <View style={styles.transcriptionRow}>
                <ThemedText style={styles.transcriptionText}>
                  /{item.transcription}/
                </ThemedText>
                <TouchableOpacity
                  onPress={() => speakWord(item.word)}
                  style={styles.speakerButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <IconSymbol
                    name="speaker.wave.2.fill"
                    size={18}
                    color={theme.tint}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => toggleFavorite(item.word)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.starButton}
              disabled={savingWord === item.word}
            >
              <IconSymbol
                name={saved ? 'star.fill' : 'star'}
                size={26}
                color={saved ? '#FFD700' : theme.icon}
              />
            </TouchableOpacity>
          </View>

          <View style={[styles.categoryBadge, { backgroundColor: `${color}22` }]}>
            <Text style={styles.categoryEmoji}>
              {getCategoryEmoji(item.category)}
            </Text>
            <ThemedText style={[styles.categoryLabel, { color }]}>
              {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
            </ThemedText>
          </View>

          <ThemedText style={styles.definitionPreview} numberOfLines={2}>
            {item.definition}
          </ThemedText>
        </TouchableOpacity>
      );
    },
    [
      theme.card,
      theme.icon,
      theme.tint,
      isDark,
      getCategoryColor,
      getCategoryEmoji,
      isWordSaved,
      savingWord,
      toggleFavorite,
      speakWord,
    ],
  );

  const keyExtractor = useCallback((item: VocabularyWord) => item.id, []);

  // ==================== RENDER ====================

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
      <ThemedView style={styles.container}>
        {/* ========== HEADER ========== */}
        <View style={[styles.header, { backgroundColor: theme.background }]}>
          <View style={styles.headerRow}>
            <View>
              <ThemedText type="title" style={styles.headerTitle}>
                Vocabulary
              </ThemedText>
              <ThemedText style={styles.headerSubtitle}>
                {filteredWords.length}{' '}
                {filteredWords.length === 1 ? 'word' : 'words'}
              </ThemedText>
            </View>
            <View style={styles.favoritesCountBadge}>
              <Text style={styles.favoritesCountEmoji}>⭐</Text>
              <ThemedText style={styles.favoritesCountText}>
                {counts.favorites}
              </ThemedText>
            </View>
          </View>

          {/* Search */}
          <View
            style={[
              styles.searchInputWrapper,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <IconSymbol name="magnifyingglass" size={18} color={theme.icon} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search words, definitions, examples..."
              placeholderTextColor={theme.secondaryText}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery !== '' && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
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
        </View>

        {/* ========== CATEGORY CHIPS ========== */}
        <View style={styles.chipsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContent}
          >
            {chips.map(chip => {
              const isActive = filterMode === chip.key;
              const chipColor =
                chip.key === 'all'
                  ? theme.tint
                  : chip.key === 'favorites'
                  ? '#FFD700'
                  : getCategoryColor(chip.key);

              return (
                <TouchableOpacity
                  key={chip.key}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isActive ? chipColor : theme.card,
                      borderColor: isActive ? chipColor : theme.border,
                    },
                  ]}
                  onPress={() => setFilterMode(chip.key)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.chipEmoji}>{chip.emoji}</Text>
                  <ThemedText
                    style={[
                      styles.chipLabel,
                      {
                        color: isActive
                          ? chip.key === 'favorites'
                            ? '#000'
                            : '#FFFFFF'
                          : theme.text,
                      },
                    ]}
                  >
                    {chip.label}
                  </ThemedText>
                  <View
                    style={[
                      styles.chipCount,
                      {
                        backgroundColor: isActive
                          ? chip.key === 'favorites'
                            ? 'rgba(0,0,0,0.15)'
                            : 'rgba(255,255,255,0.25)'
                          : theme.background,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipCountText,
                        {
                          color: isActive
                            ? chip.key === 'favorites'
                              ? '#000'
                              : '#FFFFFF'
                            : theme.secondaryText,
                        },
                      ]}
                    >
                      {chip.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ========== LIST ========== */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : filteredWords.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>{emptyMessage?.emoji}</Text>
            <ThemedText type="title" style={styles.emptyTitle}>
              {emptyMessage?.title}
            </ThemedText>
            <ThemedText style={styles.emptySubtitle}>
              {emptyMessage?.subtitle}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredWords}
            keyExtractor={keyExtractor}
            renderItem={renderWordCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            initialNumToRender={15}
            maxToRenderPerBatch={10}
            windowSize={10}
          />
        )}

        {/* ========== DETAIL MODAL (без <Modal> — 100% рабочий ScrollView) ========== */}
        {selectedWord && (
          <>
            {/* Backdrop */}
            <Animated.View
              style={[styles.backdrop, { opacity: backdropOpacity }]}
            >
              <TouchableOpacity
                style={StyleSheet.absoluteFillObject}
                activeOpacity={1}
                onPress={handleCloseModal}
                accessibilityRole="button"
                accessibilityLabel="Close word details"
              />
            </Animated.View>

            {/* Sheet */}
            <Animated.View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.card,
                  borderTopColor: getCategoryColor(selectedWord.category),
                  transform: [
                    {
                      translateY: Animated.add(sheetTranslateY, dragY),
                    },
                  ],
                },
              ]}
            >
              {/* Draggable handle area */}
              <View
                style={styles.draggableArea}
                {...panResponder.panHandlers}
              >
                <View
                  style={[styles.handleBar, { backgroundColor: theme.border }]}
                />
              </View>

              {/* ScrollView — работает без конфликтов */}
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
                {/* Top row: word + transcription + star */}
                <View style={styles.modalTopRow}>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="title" style={styles.modalWord}>
                      {selectedWord.word}
                    </ThemedText>
                    <View style={styles.transcriptionRow}>
                      <ThemedText style={styles.modalTranscription}>
                        /{selectedWord.transcription}/
                      </ThemedText>
                      <TouchableOpacity
                        onPress={() => speakWord(selectedWord.word)}
                        style={styles.speakerButton}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <IconSymbol
                          name="speaker.wave.2.fill"
                          size={20}
                          color={theme.tint}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => toggleFavorite(selectedWord.word)}
                    style={styles.modalStarButton}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <IconSymbol
                      name={
                        isWordSaved(selectedWord.word) ? 'star.fill' : 'star'
                      }
                      size={34}
                      color={isWordSaved(selectedWord.word) ? '#FFD700' : theme.icon}
                    />
                  </TouchableOpacity>
                </View>

                {/* Category badge */}
                <View
                  style={[
                    styles.modalCategoryBadge,
                    {
                      backgroundColor: `${getCategoryColor(
                        selectedWord.category,
                      )}22`,
                    },
                  ]}
                >
                  <Text style={styles.categoryEmoji}>
                    {getCategoryEmoji(selectedWord.category)}
                  </Text>
                  <ThemedText
                    style={[
                      styles.categoryLabel,
                      { color: getCategoryColor(selectedWord.category) },
                    ]}
                  >
                    {selectedWord.category.charAt(0).toUpperCase() +
                      selectedWord.category.slice(1)}
                  </ThemedText>
                </View>

                {/* Definition */}
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Definition
                </ThemedText>
                <ThemedText style={styles.modalDefinition}>
                  {selectedWord.definition}
                </ThemedText>

                <TouchableOpacity
                  style={[styles.listenButton, { borderColor: theme.tint }]}
                  onPress={() => speakDefinition(selectedWord.definition)}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="speaker.wave.2.fill"
                    size={16}
                    color={theme.tint}
                  />
                  <ThemedText
                    style={{ color: theme.tint, marginLeft: 6, fontWeight: '500' }}
                  >
                    Listen to definition
                  </ThemedText>
                </TouchableOpacity>

                {/* Example */}
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Example
                </ThemedText>
                <View
                  style={[
                    styles.exampleBox,
                    { backgroundColor: theme.background },
                  ]}
                >
                  <ThemedText style={styles.modalExample}>
                    "{selectedWord.example}"
                  </ThemedText>
                </View>

                <TouchableOpacity
                  style={[styles.listenButton, { borderColor: theme.tint }]}
                  onPress={() => speakExample(selectedWord.example)}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="speaker.wave.2.fill"
                    size={16}
                    color={theme.tint}
                  />
                  <ThemedText
                    style={{ color: theme.tint, marginLeft: 6, fontWeight: '500' }}
                  >
                    Listen to example
                  </ThemedText>
                </TouchableOpacity>

                {/* Action buttons */}
                {isWordSaved(selectedWord.word) ? (
                  <TouchableOpacity
                    style={[
                      styles.modalRemoveButton,
                      { backgroundColor: isDark ? '#3a1f1f' : '#FFE5E5' },
                    ]}
                    onPress={() => toggleFavorite(selectedWord.word)}
                    activeOpacity={0.7}
                  >
                    <IconSymbol name="star.slash" size={18} color="#E53935" />
                    <ThemedText style={styles.modalRemoveText}>
                      Remove from Favorites
                    </ThemedText>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.modalAddButton,
                      { backgroundColor: theme.tint },
                    ]}
                    onPress={() => toggleFavorite(selectedWord.word)}
                    activeOpacity={0.7}
                  >
                    <IconSymbol name="star.fill" size={18} color="#FFFFFF" />
                    <Text style={styles.modalAddText}>Add to Favorites</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={handleCloseModal}
                  activeOpacity={0.6}
                >
                  <ThemedText
                    style={{ color: theme.secondaryText, fontSize: 15 }}
                  >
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

  // Header
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  favoritesCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  favoritesCountEmoji: {
    fontSize: 14,
  },
  favoritesCountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFD700',
  },

  // Search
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
    fontSize: 15,
    paddingVertical: 0,
  },

  // Chips
  chipsContainer: {
    maxHeight: 48,
    marginBottom: 8,
  },
  chipsContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginRight: 6,
  },
  chipCount: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  chipCountText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Loading / Empty
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: SCREEN_HEIGHT * 0.1,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },

  // Word card
  wordCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleBlock: {
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  wordText: {
    fontSize: 18,
    fontWeight: '700',
  },
  savedBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  savedBadgeEmoji: {
    fontSize: 12,
  },
  starButton: {
    padding: 4,
  },
  transcriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  transcriptionText: {
    fontSize: 13,
    fontStyle: 'italic',
    opacity: 0.7,
    flex: 1,
  },
  speakerButton: {
    padding: 4,
    marginLeft: 6,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 12,
    marginRight: 4,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  definitionPreview: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.85,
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
  },
  draggableArea: {
    alignItems: 'center',
    paddingVertical: 12,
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
  modalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  modalStarButton: {
    padding: 4,
  },
  modalWord: {
    fontSize: 28,
    fontWeight: '700',
  },
  modalTranscription: {
    fontSize: 15,
    fontStyle: 'italic',
    opacity: 0.7,
    marginRight: 8,
    flex: 1,
  },
  modalCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 16,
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
  modalDefinition: {
    fontSize: 15,
    lineHeight: 22,
  },
  exampleBox: {
    padding: 14,
    borderRadius: 12,
  },
  modalExample: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 10,
    marginBottom: 4,
  },
  modalRemoveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
    marginTop: 20,
  },
  modalRemoveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E53935',
  },
  modalAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
    marginTop: 20,
  },
  modalAddText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalCloseButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
});