import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { fetchDailyQuote } from '../services/quoteService';
import { borderRadius, spacing, shadows } from '../theme/spacing';
import { textStyles } from '../theme/typography';

const DailyQuote = () => {
  const { colors } = useTheme();
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadQuote();
  }, []);

  const loadQuote = async () => {
    setIsLoading(true);
    const fetchedQuote = await fetchDailyQuote();
    setQuote(fetchedQuote);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.card }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!quote) return null;

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, shadows.lg]}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="sparkles" size={24} color="rgba(255,255,255,0.9)" />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.quoteText}>"{quote.content}"</Text>
        <Text style={styles.authorText}>— {quote.author}</Text>
      </View>

      <View style={styles.decoration}>
        <Ionicons
          name="chatbubble-ellipses"
          size={60}
          color="rgba(255,255,255,0.1)"
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginVertical: spacing.md,
    overflow: 'hidden',
    minHeight: 120,
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'absolute',
    top: spacing.base,
    left: spacing.base,
  },
  content: {
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  quoteText: {
    ...textStyles.body,
    color: 'rgba(255,255,255,0.95)',
    fontStyle: 'italic',
    lineHeight: 24,
  },
  authorText: {
    ...textStyles.label,
    color: 'rgba(255,255,255,0.8)',
    marginTop: spacing.md,
    textAlign: 'right',
  },
  decoration: {
    position: 'absolute',
    right: -10,
    bottom: -10,
  },
});

export default DailyQuote;
