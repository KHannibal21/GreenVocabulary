// app/(tabs)/quiz.tsx

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import vocabularyData, { VocabularyWord } from '@/data/vocabulary';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ==================== CONSTANTS ====================
const CATEGORY_EMOJI: Record<string, string> = {
  ecology: '🌍',
  energy: '⚡',
  conservation: '🌱',
  pollution: '🏭',
  waste: '♻️',
  climate: '🌡️',
  water: '💧',
  general: '📘',
};

const ECO_FACTS = [
  { text: 'Biodiversity refers to the variety of life in a particular habitat.', answer: true },
  { text: 'Carbon footprint is the amount of oxygen produced by a person.', answer: false },
  { text: 'Renewable energy comes from sources that do not deplete.', answer: true },
  { text: 'Deforestation helps increase biodiversity.', answer: false },
  { text: 'Compost is a type of synthetic fertilizer.', answer: false },
  { text: 'Solar power is a form of renewable energy.', answer: true },
  { text: 'Landfills are the most sustainable way to manage waste.', answer: false },
  { text: 'Climate change only affects polar bears.', answer: false },
  { text: 'Recycling aluminium saves 95% of the energy needed to make new aluminium.', answer: true },
  { text: 'Wetlands act as natural water filters.', answer: true },
];

type QuestionType = 'word-to-def' | 'def-to-word' | 'truefalse' | 'category-match';

interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  correctAnswer: string;
  options: string[];
  wordData?: VocabularyWord;
}

// ==================== UTILS ====================
const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

const getUniqueDistractors = (pool: string[], correct: string, count: number): string[] => {
  const filtered = pool.filter(item => item !== correct);
  return shuffle(filtered).slice(0, count);
};

// ==================== QUESTION GENERATOR ====================
const generateQuestions = (words: VocabularyWord[]): QuizQuestion[] => {
  if (words.length < 4) return [];

  const shuffled = shuffle(words);
  const questions: QuizQuestion[] = [];

  // 1. Word → Definition (3 вопроса)
  shuffled.slice(0, 3).forEach((word, idx) => {
    const wrongDefs = getUniqueDistractors(words.map(w => w.definition), word.definition, 2);
    questions.push({
      id: `wd-${idx}`,
      type: 'word-to-def',
      prompt: `What does "${word.word}" mean?`,
      correctAnswer: word.definition,
      options: shuffle([word.definition, ...wrongDefs]),
      wordData: word,
    });
  });

  // 2. Definition → Word (3 вопроса)
  shuffled.slice(3, 6).forEach((word, idx) => {
    const wrongWords = getUniqueDistractors(words.map(w => w.word), word.word, 2);
    questions.push({
      id: `dw-${idx}`,
      type: 'def-to-word',
      prompt: `Which word matches this definition?\n\n"${word.definition}"`,
      correctAnswer: word.word,
      options: shuffle([word.word, ...wrongWords]),
      wordData: word,
    });
  });

  // 3. True / False (2 вопроса)
  const facts = shuffle(ECO_FACTS).slice(0, 2);
  facts.forEach((fact, idx) => {
    questions.push({
      id: `tf-${idx}`,
      type: 'truefalse',
      prompt: fact.text,
      correctAnswer: fact.answer ? 'True' : 'False',
      options: ['True', 'False'],
    });
  });

  // 4. Category Match (2 вопроса)
  const allCategories = [...new Set(words.map(w => w.category))];
  shuffled.slice(6, 8).forEach((word, idx) => {
    const wrongCats = getUniqueDistractors(allCategories, word.category, 2);
    questions.push({
      id: `cm-${idx}`,
      type: 'category-match',
      prompt: `Which category does "${word.word}" belong to?`,
      correctAnswer: word.category,
      options: shuffle([word.category, ...wrongCats]),
      wordData: word,
    });
  });

  return shuffle(questions);
};

// ==================== SOUND ENGINE (Safe Stub) ====================
// Заглушка, чтобы не было варнингов expo-av.
// Когда добавишь expo-audio и mp3 файлы, замени эту реализацию.
class SoundEngine {
  private enabled = true;

  async init() {
    // No-op: звук отключён до миграции на expo-audio
  }

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  async playCorrect() {
    // TODO: Replace with expo-audio player when sound files are added
  }

  async playIncorrect() {
    // TODO: Replace with expo-audio player when sound files are added
  }

  async dispose() {
    // No-op
  }
}

// ==================== COMPONENT ====================
export default function QuizScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  // State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [mistakes, setMistakes] = useState<QuizQuestion[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Refs
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const soundEngine = useRef<SoundEngine>(new SoundEngine());

  // Init & Cleanup
  useEffect(() => {
    soundEngine.current.init();
    return () => {
      soundEngine.current.dispose();
      Speech.stop();
    };
  }, []);

  // Generate questions on mount
  useEffect(() => {
    if (vocabularyData.length > 0) {
      setQuestions(generateQuestions(vocabularyData));
    }
  }, []);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];

  // Progress bar animation
  useEffect(() => {
    if (totalQuestions > 0) {
      Animated.timing(progressAnim, {
        toValue: (currentIndex + 1) / totalQuestions,
        duration: 400,
        useNativeDriver: false,
      }).start();
    }
  }, [currentIndex, totalQuestions, progressAnim]);

  // Transition animation
  const animateTransition = useCallback(() => {
    scaleAnim.setValue(0.95);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 80,
          friction: 10,
        }),
      ]),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  // Haptic feedback
  const triggerHaptic = useCallback((type: 'success' | 'error' | 'selection') => {
    if (Platform.OS === 'web') return;
    try {
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Handlers
  const handleOptionSelect = useCallback(
    (option: string) => {
      if (isAnswerChecked) return;
      setSelectedOption(option);
      triggerHaptic('selection');
    },
    [isAnswerChecked, triggerHaptic],
  );

  const handleCheckAnswer = useCallback(() => {
    if (!selectedOption || !currentQuestion) return;
    setIsAnswerChecked(true);

    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
      if (soundEnabled) soundEngine.current.playCorrect();
      triggerHaptic('success');
    } else {
      setMistakes(prev => [...prev, currentQuestion]);
      if (soundEnabled) soundEngine.current.playIncorrect();
      triggerHaptic('error');
    }
  }, [selectedOption, currentQuestion, soundEnabled, triggerHaptic]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= totalQuestions) {
      setQuizFinished(true);
    } else {
      setSelectedOption(null);
      setIsAnswerChecked(false);
      setCurrentIndex(prev => prev + 1);
      animateTransition();
    }
  }, [currentIndex, totalQuestions, animateTransition]);

  const handleRestart = useCallback(() => {
    setQuestions(generateQuestions(vocabularyData));
    setCurrentIndex(0);
    setScore(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setQuizFinished(false);
    setMistakes([]);
    fadeAnim.setValue(1);
    progressAnim.setValue(0);
  }, [fadeAnim, progressAnim]);

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const newVal = !prev;
      soundEngine.current.setEnabled(newVal);
      return newVal;
    });
  }, []);

  const speakPrompt = useCallback(() => {
    if (!currentQuestion) return;
    Speech.stop();
    if (currentQuestion.wordData) {
      if (currentQuestion.type === 'word-to-def' || currentQuestion.type === 'category-match') {
        Speech.speak(currentQuestion.wordData.word, { language: 'en-US', rate: 0.8 });
      } else {
        Speech.speak(currentQuestion.wordData.definition, { language: 'en-US', rate: 0.85 });
      }
    } else {
      Speech.speak(currentQuestion.prompt, { language: 'en-US', rate: 0.9 });
    }
  }, [currentQuestion]);

  // Option styling helpers
  const getOptionStyle = useCallback(
    (option: string) => {
      const base = { backgroundColor: theme.card, borderColor: theme.border };

      if (!isAnswerChecked) {
        return {
          ...base,
          borderColor: selectedOption === option ? theme.tint : theme.border,
          backgroundColor: selectedOption === option ? `${theme.tint}15` : theme.card,
        };
      }

      if (option === currentQuestion?.correctAnswer) {
        return {
          ...base,
          backgroundColor: isDark ? '#1b3a20' : '#E8F5E9',
          borderColor: '#4CAF50',
        };
      }

      if (option === selectedOption && option !== currentQuestion?.correctAnswer) {
        return {
          ...base,
          backgroundColor: isDark ? '#3a1f1f' : '#FFEBEE',
          borderColor: '#E53935',
        };
      }

      return base;
    },
    [isAnswerChecked, selectedOption, currentQuestion, theme, isDark],
  );

  const getOptionTextColor = useCallback(
    (option: string) => {
      if (!isAnswerChecked) return selectedOption === option ? theme.tint : theme.text;
      if (option === currentQuestion?.correctAnswer) return '#4CAF50';
      if (option === selectedOption && option !== currentQuestion?.correctAnswer) return '#E53935';
      return theme.secondaryText;
    },
    [isAnswerChecked, selectedOption, currentQuestion, theme],
  );

  const formatCategoryOption = useCallback((cat: string) => {
    const emoji = CATEGORY_EMOJI[cat] || '📘';
    return `${emoji} ${cat.charAt(0).toUpperCase() + cat.slice(1)}`;
  }, []);

  const questionTypeLabel = useMemo(() => {
    switch (currentQuestion?.type) {
      case 'word-to-def': return '📖 Word → Definition';
      case 'def-to-word': return '🔍 Definition → Word';
      case 'truefalse': return '❓ True or False';
      case 'category-match': return '🏷️ Category Match';
      default: return '';
    }
  }, [currentQuestion?.type]);

  // ==================== EMPTY STATE ====================
  if (questions.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
        <ThemedView style={styles.centered}>
          <ActivityIndicator size="large" color={theme.tint} />
          <ThemedText style={{ marginTop: 12 }}>Generating questions...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // ==================== RESULTS SCREEN ====================
  if (quizFinished) {
    const percentage = Math.round((score / totalQuestions) * 100);
    const feedback =
      percentage >= 80 ? 'Outstanding! 🌟' :
      percentage >= 60 ? 'Good effort! 💪' :
      percentage >= 40 ? 'Keep practicing! 📚' : "Don't give up! 🌱";

    const feedbackColor = percentage >= 80 ? '#4CAF50' : percentage >= 60 ? '#FF9800' : '#E53935';

    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
        <ThemedView style={styles.container}>
          <ScrollView contentContainerStyle={styles.resultScrollContent} showsVerticalScrollIndicator={false}>
            {/* Score circle */}
            <View style={styles.scoreCircleContainer}>
              <View style={[styles.scoreCircle, { borderColor: feedbackColor }]}>
                <ThemedText style={[styles.scorePercent, { color: feedbackColor }]}>{percentage}%</ThemedText>
                <ThemedText style={styles.scoreFraction}>{score}/{totalQuestions}</ThemedText>
              </View>
            </View>

            <ThemedText type="title" style={styles.resultTitle}>Quiz Complete!</ThemedText>
            <ThemedText style={[styles.resultFeedback, { color: feedbackColor }]}>{feedback}</ThemedText>

            {/* Mistakes review */}
            {mistakes.length > 0 && (
              <View style={styles.mistakesSection}>
                <ThemedText type="subtitle" style={styles.mistakesTitle}>Review Mistakes ({mistakes.length})</ThemedText>
                {mistakes.map((q, i) => (
                  <View key={q.id} style={[styles.mistakeCard, { backgroundColor: isDark ? '#2a1f1f' : '#FFF3E0', borderLeftColor: '#E53935' }]}>
                    <ThemedText style={styles.mistakeType}>
                      {q.type === 'word-to-def' ? '📖' : q.type === 'def-to-word' ? '🔍' : q.type === 'truefalse' ? '❓' : '🏷️'} Q{i + 1}
                    </ThemedText>
                    <ThemedText style={styles.mistakePrompt} numberOfLines={3}>{q.prompt}</ThemedText>
                    <View style={styles.mistakeAnswerRow}>
                      <MaterialIcons name="check-circle" size={14} color="#4CAF50" />
                      <ThemedText style={styles.mistakeCorrect}>{q.correctAnswer}</ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity style={[styles.restartButton, { backgroundColor: theme.tint }]} onPress={handleRestart} activeOpacity={0.8}>
              <IconSymbol name="arrow.triangle.turn.up.right.circle.fill" size={20} color="#FFFFFF" />
              <ThemedText style={styles.restartButtonText}>Restart Quiz</ThemedText>
            </TouchableOpacity>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // ==================== ACTIVE QUIZ ====================
  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.scoreBadge, { backgroundColor: isDark ? '#3a3520' : '#FFF9C4' }]}>
              <IconSymbol name="star.fill" size={16} color="#FFD700" />
              <ThemedText style={[styles.scoreText, { color: isDark ? '#FFD700' : '#F57F17' }]}>{score}</ThemedText>
            </View>
            <ThemedText style={styles.progressText}>{currentIndex + 1}/{totalQuestions}</ThemedText>
          </View>

          <TouchableOpacity onPress={toggleSound} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel={soundEnabled ? 'Mute sounds' : 'Enable sounds'}>
            <IconSymbol name={soundEnabled ? 'speaker.wave.2.fill' : 'speaker.slash.fill'} size={22} color={soundEnabled ? theme.tint : theme.secondaryText} />
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBarContainer}>
          <Animated.View style={[styles.progressBarFill, { backgroundColor: theme.tint, width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        </View>

        {/* Question content */}
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
            {/* Question card */}
            <ThemedView style={[styles.questionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.questionHeader}>
                <ThemedText style={styles.questionType}>{questionTypeLabel}</ThemedText>
                <TouchableOpacity onPress={speakPrompt} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Listen to question">
                  <IconSymbol name="speaker.wave.2.fill" size={22} color={theme.tint} />
                </TouchableOpacity>
              </View>

              <ThemedText style={styles.prompt}>{currentQuestion?.prompt}</ThemedText>

              {currentQuestion?.wordData && (
                <View style={styles.categoryHint}>
                  <ThemedText style={styles.categoryHintText}>
                    {CATEGORY_EMOJI[currentQuestion.wordData.category]} {currentQuestion.wordData.category.charAt(0).toUpperCase() + currentQuestion.wordData.category.slice(1)}
                  </ThemedText>
                </View>
              )}
            </ThemedView>

            {/* Options */}
            <View style={styles.optionsContainer}>
              {currentQuestion?.options.map((option, idx) => (
                <TouchableOpacity
                  key={`${currentQuestion.id}-${idx}`}
                  style={[styles.optionButton, getOptionStyle(option)]}
                  onPress={() => handleOptionSelect(option)}
                  disabled={isAnswerChecked}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedOption === option }}
                >
                  <ThemedText style={[styles.optionText, { color: getOptionTextColor(option) }]}>
                    {currentQuestion?.type === 'category-match' ? formatCategoryOption(option) : option}
                  </ThemedText>

                  {isAnswerChecked && option === currentQuestion.correctAnswer && (
                    <IconSymbol name="checkmark.circle.fill" size={22} color="#4CAF50" />
                  )}
                  {isAnswerChecked && option === selectedOption && option !== currentQuestion.correctAnswer && (
                    <IconSymbol name="xmark.circle.fill" size={22} color="#E53935" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Feedback card */}
            {isAnswerChecked && (
              <Animated.View>
                <ThemedView style={[styles.feedbackCard, { backgroundColor: theme.card, borderColor: selectedOption === currentQuestion.correctAnswer ? '#4CAF50' : '#E53935' }]}>
                  <ThemedText style={styles.feedbackEmoji}>{selectedOption === currentQuestion.correctAnswer ? '🎉' : '😔'}</ThemedText>
                  <ThemedText style={styles.feedbackText}>{selectedOption === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}</ThemedText>
                  {selectedOption !== currentQuestion.correctAnswer && (
                    <ThemedText style={styles.correctAnswerText}>Correct: {currentQuestion.correctAnswer}</ThemedText>
                  )}
                </ThemedView>

                <TouchableOpacity style={[styles.nextButton, { backgroundColor: theme.tint }]} onPress={handleNext} activeOpacity={0.8}>
                  <ThemedText style={styles.nextButtonText}>{currentIndex + 1 === totalQuestions ? 'See Results' : 'Next Question'}</ThemedText>
                  <IconSymbol name="chevron.right" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Check button */}
            {!isAnswerChecked && (
              <TouchableOpacity
                style={[styles.checkButton, { backgroundColor: selectedOption ? theme.tint : theme.border }]}
                onPress={handleCheckAnswer}
                disabled={!selectedOption}
                activeOpacity={0.8}
              >
                <ThemedText style={[styles.checkButtonText, { color: selectedOption ? '#FFFFFF' : theme.secondaryText }]}>Check Answer</ThemedText>
              </TouchableOpacity>
            )}
          </Animated.View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================
const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scoreBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 4 },
  scoreText: { fontWeight: '700', fontSize: 16 },
  progressText: { fontSize: 14, fontWeight: '600', opacity: 0.7 },

  // Progress bar
  progressBarContainer: { height: 4, backgroundColor: '#E0E0E0', marginHorizontal: 16, borderRadius: 2, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: '100%', borderRadius: 2 },

  // Scroll content
  scrollContent: { padding: 16, paddingBottom: 40 },

  // Question card
  questionCard: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 20 },
  questionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  questionType: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, opacity: 0.7 },
  prompt: { fontSize: 18, fontWeight: '600', lineHeight: 26 },
  categoryHint: { marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(0,0,0,0.1)' },
  categoryHintText: { fontSize: 13, opacity: 0.6 },

  // Options
  optionsContainer: { gap: 10, marginBottom: 20 },
  optionButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1.5, minHeight: 56 },
  optionText: { fontSize: 15, flex: 1, lineHeight: 22, marginRight: 12 },

  // Feedback
  feedbackCard: { borderRadius: 14, borderWidth: 1.5, padding: 16, alignItems: 'center', marginBottom: 16 },
  feedbackEmoji: { fontSize: 32, marginBottom: 4 },
  feedbackText: { fontSize: 20, fontWeight: '700' },
  correctAnswerText: { fontSize: 14, marginTop: 8, opacity: 0.8, textAlign: 'center', lineHeight: 20 },

  // Buttons
  nextButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 25, gap: 8 },
  nextButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  checkButton: { paddingVertical: 16, borderRadius: 25, alignItems: 'center' },
  checkButtonText: { fontSize: 16, fontWeight: '700' },

  // Results
  resultScrollContent: { flexGrow: 1, padding: 24, alignItems: 'center' },
  scoreCircleContainer: { marginBottom: 20 },
  scoreCircle: { width: 140, height: 140, borderRadius: 70, borderWidth: 6, alignItems: 'center', justifyContent: 'center' },
  scorePercent: { fontSize: 36, fontWeight: '800' },
  scoreFraction: { fontSize: 14, opacity: 0.6, marginTop: 2 },
  resultTitle: { fontSize: 26, fontWeight: '700', marginBottom: 4 },
  resultFeedback: { fontSize: 18, fontWeight: '600', marginBottom: 24 },
  mistakesSection: { alignSelf: 'stretch', marginBottom: 24 },
  mistakesTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  mistakeCard: { borderLeftWidth: 4, borderRadius: 10, padding: 12, marginBottom: 8 },
  mistakeType: { fontSize: 12, fontWeight: '600', opacity: 0.7, marginBottom: 4 },
  mistakePrompt: { fontSize: 14, lineHeight: 20, marginBottom: 6 },
  mistakeAnswerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mistakeCorrect: { fontSize: 13, color: '#4CAF50', fontWeight: '600', flex: 1 },
  restartButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 30, gap: 10 },
  restartButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
});