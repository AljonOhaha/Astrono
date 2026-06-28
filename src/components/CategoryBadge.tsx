// src/components/CategoryBadge.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CATEGORY_META, spacing, radius } from '../theme';
import type { EventCategory } from '../theme';

interface Props {
  category: EventCategory;
  selected?: boolean;
  onPress?: () => void;
  small?: boolean;
}

export function CategoryBadge({ category, selected, onPress, small }: Props) {
  const meta = CATEGORY_META[category];
  const Tag = onPress ? TouchableOpacity : View;

  return (
    <Tag
      onPress={onPress}
      style={[
        styles.badge,
        { backgroundColor: meta.color + (selected ? '30' : '18') },
        small && styles.small,
      ]}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, { color: meta.color }, small && styles.smallText]}>
        {small ? meta.short : category}
      </Text>
    </Tag>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
  },
  small: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  smallText: {
    fontSize: 11,
  },
});
