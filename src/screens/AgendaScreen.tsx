// src/screens/AgendaScreen.tsx
import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { colors, spacing } from '../theme';
import type { EventCategory } from '../theme';
import { getCelestialEvents, filterEvents, getUpcomingEvents } from '../utils/astronomyEngine';
import type { CelestialEvent } from '../utils/astronomyEngine';
import { EventCard } from '../components/EventCard';
import { EventDetailSheet } from '../components/EventDetailSheet';
import { FilterBar } from '../components/FilterBar';
import { ViewingIndexCard } from '../components/ViewingIndexCard';
import { useLocation } from '../hooks/useLocation';

export default function AgendaScreen() {
  const { location } = useLocation();
  const [selectedEvent, setSelectedEvent] = useState<CelestialEvent | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<EventCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUpcomingOnly, setShowUpcomingOnly] = useState(true);

  const allEvents = useMemo(() => getCelestialEvents(), []);

  const filteredEvents = useMemo(() => {
    let base = showUpcomingOnly ? getUpcomingEvents(allEvents) : allEvents;
    return filterEvents(base, selectedCategories, searchQuery);
  }, [allEvents, selectedCategories, searchQuery, showUpcomingOnly]);

  const handleToggleCategory = useCallback((cat: EventCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }, []);

  const handleClearAll = useCallback(() => {
    setSelectedCategories([]);
    setSearchQuery('');
  }, []);

  const openEvent = useCallback((event: CelestialEvent) => {
    setSelectedEvent(event);
    setSheetVisible(true);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: CelestialEvent; index: number }) => {
      const prev = filteredEvents[index - 1];
      const showDateHeader =
        !prev || prev.date.toDateString() !== item.date.toDateString();

      return (
        <EventCard
          event={item}
          onPress={() => openEvent(item)}
          showDateHeader={showDateHeader}
        />
      );
    },
    [filteredEvents, openEvent]
  );

  const ListHeader = useMemo(
    () => (
      <View>
        <View style={styles.header}>
          <View>
            <Text style={styles.appTitle}>Events</Text>
            <Text style={styles.locationTag}>
              {location.city ?? 'Your sky'} · {new Date().getFullYear()}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.upcomingToggle, showUpcomingOnly && styles.upcomingActive]}
            onPress={() => setShowUpcomingOnly((v) => !v)}
          >
            <Text style={[styles.upcomingText, showUpcomingOnly && styles.upcomingTextActive]}>
              {showUpcomingOnly ? 'Upcoming' : 'All 2026'}
            </Text>
          </TouchableOpacity>
        </View>

        <ViewingIndexCard lat={location.lat} lng={location.lng} />

        <FilterBar
          selectedCategories={selectedCategories}
          onToggleCategory={handleToggleCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearAll={handleClearAll}
        />
      </View>
    ),
    [
      location,
      selectedCategories,
      searchQuery,
      showUpcomingOnly,
      handleToggleCategory,
      handleClearAll,
    ]
  );

  const ListEmpty = (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>No events found</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? 'Try a different search term.'
          : selectedCategories.length
            ? 'Remove some filters to see more events.'
            : 'No upcoming events in this period.'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={<View style={{ height: 80 }} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={12}
        removeClippedSubviews
      />

      <EventDetailSheet
        event={selectedEvent}
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  appTitle: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  locationTag: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  upcomingToggle: {
    backgroundColor: colors.bgCard,
    borderRadius: 20,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
  },
  upcomingActive: {
    backgroundColor: colors.violet + '20',
  },
  upcomingText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  upcomingTextActive: {
    color: colors.violet,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing.xxl + spacing.xl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
