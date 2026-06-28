// src/components/FilterBar.tsx
import React from 'react';
import {
  View,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { colors, spacing, radius, CATEGORY_META } from '../theme';
import type { EventCategory } from '../theme';

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as EventCategory[];

interface Props {
  selectedCategories: EventCategory[];
  onToggleCategory: (c: EventCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onClearAll: () => void;
}

export function FilterBar({
  selectedCategories,
  onToggleCategory,
  searchQuery,
  onSearchChange,
  onClearAll,
}: Props) {
  const hasFilters = selectedCategories.length > 0 || searchQuery.trim().length > 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search events"
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={onSearchChange}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {hasFilters && (
          <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillRow}
      >
        {ALL_CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const selected = selectedCategories.includes(cat);
          return (
            <TouchableOpacity
              key={cat}
              style={[
                styles.pill,
                selected && { backgroundColor: meta.color + '25' },
              ]}
              onPress={() => onToggleCategory(cat)}
              activeOpacity={0.7}
            >
              <Text style={[styles.pillText, { color: selected ? meta.color : colors.textMuted }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: colors.textPrimary,
    fontSize: 14,
  },
  clearBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  clearText: {
    color: colors.violet,
    fontSize: 13,
    fontWeight: '500',
  },
  pillRow: {
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
    flexDirection: 'row',
  },
  pill: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
