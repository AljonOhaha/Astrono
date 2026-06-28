// src/components/EventDetailSheet.tsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CATEGORY_META, colors, radius, spacing } from '../theme';
import type { CelestialEvent } from '../utils/astronomyEngine';
import { addEventToCalendar } from '../utils/calendarSync';
import { scheduleEventNotification } from '../utils/notifications';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  event: CelestialEvent | null;
  visible: boolean;
  onClose: () => void;
}

const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function EventDetailSheet({ event, visible, onClose }: Props) {
  const [addingCalendar, setAddingCalendar] = useState(false);
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const [settingAlert, setSettingAlert] = useState(false);
  const [alertSet, setAlertSet] = useState(false);

  if (!event) return null;
  const meta = CATEGORY_META[event.category];

  async function handleAddToCalendar() {
    setAddingCalendar(true);
    try {
      await addEventToCalendar(event!);
      setAddedToCalendar(true);
      Alert.alert('Added', `"${event!.title}" has been added to your calendar.`);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Could not add to calendar.';
      Alert.alert('Error', message);
    } finally {
      setAddingCalendar(false);
    }
  }

  async function handleSetAlert() {
    setSettingAlert(true);
    try {
      const id = await scheduleEventNotification(event!);
      if (id) {
        setAlertSet(true);
        Alert.alert('Alert set', `You'll be notified 24 hours before "${event!.title}".`);
      } else {
        Alert.alert('Could not set alert', 'Event may have passed or permission was denied.');
      }
    } finally {
      setSettingAlert(false);
    }
  }

  const dateStr = `${MONTH_LONG[event.date.getMonth()]} ${event.date.getDate()}, ${event.date.getFullYear()}`;

  const facts = [
    event.peakTime && { label: 'Peak time', value: event.peakTime },
    event.direction && { label: 'Where to look', value: event.direction },
    { label: 'Rarity', value: `${event.rarity} event` },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.handle} />

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.emoji}>{meta.emoji}</Text>
            <View style={styles.headerText}>
              <Text style={styles.dateLabel}>{dateStr}</Text>
              <Text style={styles.title}>{event.title}</Text>
              <CategoryBadge category={event.category} />
            </View>
          </View>

          <View style={styles.factsGrid}>
            {facts.map(({ label, value }) => (
              <View key={label} style={styles.factItem}>
                <Text style={styles.factKey}>{label}</Text>
                <Text style={styles.factValue}>{value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>

          {event.significance && (
            <View style={styles.significanceBlock}>
              <Text style={styles.significanceLabel}>Did you know</Text>
              <Text style={styles.significance}>{event.significance}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, addedToCalendar && styles.btnDone]}
              onPress={handleAddToCalendar}
              disabled={addingCalendar || addedToCalendar}
            >
              {addingCalendar ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.btnTextPrimary}>
                  {addedToCalendar ? 'Added to calendar' : 'Add to calendar'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnSecondary, alertSet && styles.btnDone]}
              onPress={handleSetAlert}
              disabled={settingAlert || alertSet}
            >
              {settingAlert ? (
                <ActivityIndicator size="small" color={colors.violet} />
              ) : (
                <Text style={styles.btnTextSecondary}>
                  {alertSet ? 'Alert set' : 'Set 24h alert'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={{ height: spacing.xxl }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: colors.bgSheet,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: '82%',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.bgBadge,
    borderRadius: radius.pill,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  emoji: {
    fontSize: 36,
    lineHeight: 42,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  dateLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: spacing.xs,
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  factItem: {
    width: '47%',
    backgroundColor: colors.bgBadge,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
  },
  factKey: {
    color: colors.textMuted,
    fontSize: 11,
    marginBottom: 2,
  },
  factValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  significanceBlock: {
    backgroundColor: colors.violet + '12',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  significanceLabel: {
    color: colors.violet,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  significance: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  actions: {
    gap: spacing.sm,
  },
  btn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: colors.violetDim,
  },
  btnSecondary: {
    backgroundColor: colors.bgBadge,
  },
  btnDone: {
    opacity: 0.5,
  },
  btnTextPrimary: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  btnTextSecondary: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '500',
  },
});
