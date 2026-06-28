// src/components/ViewingIndexCard.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { getViewingIndex, ViewingData } from '../utils/viewingIndex';
import { colors, spacing, radius } from '../theme';

interface Props {
  lat: number;
  lng: number;
}

export function ViewingIndexCard({ lat, lng }: Props) {
  const [data, setData] = useState<ViewingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getViewingIndex(lat, lng)
      .then(setData)
      .finally(() => setLoading(false));
  }, [lat, lng]);

  const scoreColor =
    !data
      ? colors.textMuted
      : data.score >= 75
        ? colors.scoreHigh
        : data.score >= 45
          ? colors.scoreMid
          : colors.scoreLow;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.label}>Tonight&apos;s viewing index</Text>
        {loading ? (
          <ActivityIndicator size="small" color={colors.violet} />
        ) : (
          <Text style={[styles.score, { color: scoreColor }]}>
            {data?.score ?? '—'}%
          </Text>
        )}
      </View>
      {data && !loading && (
        <>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${data.score}%` as `${number}%`, backgroundColor: scoreColor },
              ]}
            />
          </View>
          <Text style={styles.sublabel}>{data.label}</Text>
          <Text style={styles.note}>{data.note}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  score: {
    fontSize: 22,
    fontWeight: '600',
  },
  barTrack: {
    height: 3,
    backgroundColor: colors.bgBadge,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  sublabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
  note: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
