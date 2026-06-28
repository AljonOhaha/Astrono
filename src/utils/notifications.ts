// src/utils/notifications.ts
import * as Notifications from 'expo-notifications';
import type { CelestialEvent } from './astronomyEngine';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule a local push notification 24 hours before a celestial event.
 * Returns the notification identifier.
 */
export async function scheduleEventNotification(
  event: CelestialEvent
): Promise<string | null> {
  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const triggerDate = new Date(event.date.getTime() - 24 * 60 * 60 * 1000);
  if (triggerDate <= new Date()) return null; // already past

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🌌 Tomorrow: ${event.title}`,
        body: event.peakTime
          ? `Peak viewing: ${event.peakTime}. ${event.direction ?? ''}`
          : event.description.slice(0, 100) + '…',
        data: { eventId: event.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    return id;
  } catch (e) {
    console.warn('Could not schedule notification:', e);
    return null;
  }
}

/**
 * Cancel a previously scheduled notification.
 */
export async function cancelEventNotification(notifId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notifId);
}

/**
 * Schedule notifications for all upcoming rare/notable events.
 */
export async function scheduleAllRareNotifications(
  events: CelestialEvent[]
): Promise<void> {
  const now = new Date();
  const rare = events.filter(
    (e) => e.isRare && e.date > now
  );
  for (const e of rare) {
    await scheduleEventNotification(e);
  }
}
