// src/components/EventCard.tsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CATEGORY_META, colors, radius, spacing } from '../theme';
import type { CelestialEvent } from '../utils/astronomyEngine';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  event: CelestialEvent;
  onPress: () => void;
  showDateHeader?: boolean;
}

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDate(date: Date): string {
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function EventCard({ event, onPress, showDateHeader }: Props) {
  const meta = CATEGORY_META[event.category];

  return (
    <View>
      {showDateHeader && (
        <View style={styles.dateHeader}>
          <Text style={styles.dateText}>{formatDate(event.date)}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.card, event.isRare && styles.rareCard]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.iconRow}>
          <Text style={styles.emoji}>{meta.emoji}</Text>
          <View style={styles.titleBlock}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={2}>
                {event.title}
              </Text>
              {event.isRare && (
                <View style={styles.rareBadge}>
                  <Text style={styles.rareText}>Rare</Text>
                </View>
              )}
            </View>
            {event.peakTime && (
              <Text style={styles.time}>Visible · {event.peakTime}</Text>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <CategoryBadge category={event.category} small />
          {event.direction && (
            <Text style={styles.direction} numberOfLines={1}>
              {event.direction}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  dateHeader: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  dateText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  card: {
    backgroundColor: colors.bgCard,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rareCard: {
    backgroundColor: colors.violet + '10',
  },
  rareBadge: {
    backgroundColor: colors.violet + '25',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginLeft: spacing.sm,
  },
  rareText: {
    color: colors.violet,
    fontSize: 10,
    fontWeight: '600',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  emoji: {
    fontSize: 24,
    marginRight: spacing.sm,
    lineHeight: 30,
  },
  titleBlock: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
    flex: 1,
  },
  time: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  direction: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
  },
});
