// src/utils/calendarSync.ts
import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';
import type { CelestialEvent } from './astronomyEngine';

async function getOrCreateCosmosCalendar(): Promise<string> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') throw new Error('Calendar permission denied');

  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const existing = calendars.find((c: Calendar.Calendar) => c.title === 'Cosmos Calendar');
  if (existing) return existing.id;

  // Create a new calendar dedicated to cosmos events
  const defaultCalendar = await getDefaultCalendarSource();
  const newId = await Calendar.createCalendarAsync({
    title: 'Cosmos Calendar',
    color: '#A78BFA',
    entityType: Calendar.EntityTypes.EVENT,
    sourceId: defaultCalendar?.id,
    source: defaultCalendar ?? { isLocalAccount: true, name: 'Cosmos', type: '' },
    name: 'Cosmos Calendar',
    ownerAccount: 'personal',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });
  return newId;
}

async function getDefaultCalendarSource() {
  if (Platform.OS === 'ios') {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const defaultCal = calendars.find((c: Calendar.Calendar) => c.allowsModifications);
    return defaultCal?.source ?? null;
  }
  return { isLocalAccount: true, name: 'Expo Calendar', type: 'com.google' };
}

/**
 * Add a single celestial event to the device calendar.
 * Returns the created event ID or throws.
 */
export async function addEventToCalendar(
  event: CelestialEvent
): Promise<string> {
  const calendarId = await getOrCreateCosmosCalendar();

  const startDate = new Date(event.date);
  startDate.setHours(20, 0, 0, 0); // Default 8 PM start for viewing

  const endDate = new Date(event.date);
  endDate.setHours(23, 59, 0, 0);

  const eventId = await Calendar.createEventAsync(calendarId, {
    title: `🌌 ${event.title}`,
    notes: [
      event.description,
      event.peakTime ? `\nPeak Time: ${event.peakTime}` : '',
      event.direction ? `Direction: ${event.direction}` : '',
      event.significance ? `\nDid You Know: ${event.significance}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    startDate,
    endDate,
    alarms: [
      { relativeOffset: -24 * 60 }, // 24 hours before
      { relativeOffset: -60 },       // 1 hour before
    ],
    availability: Calendar.Availability.FREE,
  });

  return eventId;
}
