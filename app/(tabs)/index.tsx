import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LogoutIcon } from '../../components/icons/LogoutIcon';
import { authService } from '../../services/authService';
import { supabase } from '../../services/supabase';

type Event = {
  id: string;
  title: string;
  date: string;
  end_date: string;
  emoji: string;
  type: string;
  type_color: string;
  type_text: string;
  time: string;
  description: string;
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextEvent, setNextEvent] = useState<Event | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('date', today)
      .order('date', { ascending: true });

    if (!error && data) {
      setEvents(data);
      setNextEvent(data[0] || null);
    }
    setLoading(false);
  }

  function getDaysUntil(dateStr: string) {
    const today = new Date();
    const event = new Date(dateStr);
    return Math.ceil((event.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row justify-between items-start px-5 pt-14 pb-6">
        <View className="flex-1 pr-4">
          <Text className="text-text-primary text-2xl font-semibold tracking-tight">
            {getGreeting()}
          </Text>
          <Text className="text-text-muted text-sm mt-1">{todayLabel}</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          onPress={async () => {
            await authService.logout();
            router.replace('/(auth)/login');
          }}
          accessibilityLabel="Sign out"
        >
          <LogoutIcon color="#71717A" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#A5B4FC" className="mt-12" />
      ) : (
        <>
          {nextEvent && (
            <TouchableOpacity
              className="mx-5 mb-8 bg-surface rounded-2xl p-5"
              activeOpacity={0.85}
              onPress={() => router.push(`/event/${nextEvent.id}`)}
            >
              <Text className="text-text-muted text-xs font-medium mb-3">Next up</Text>
              <View className="flex-row items-start gap-3 mb-4">
                <Text className="text-3xl">{nextEvent.emoji}</Text>
                <View className="flex-1">
                  <Text className="text-text-primary text-lg font-semibold leading-6">
                    {nextEvent.title}
                  </Text>
                  <Text className="text-text-tertiary text-sm mt-1">
                    {nextEvent.date} · {nextEvent.time}
                  </Text>
                </View>
              </View>
              <View className="flex-row gap-3">
                {[
                  [String(getDaysUntil(nextEvent.date)), 'days'],
                  [new Date().getHours().toString().padStart(2, '0'), 'hrs'],
                  [new Date().getMinutes().toString().padStart(2, '0'), 'min'],
                ].map(([num, lbl]) => (
                  <View key={lbl} className="flex-1 bg-background rounded-xl py-3 items-center">
                    <Text className="text-text-primary text-xl font-semibold tabular-nums">
                      {num}
                    </Text>
                    <Text className="text-text-muted text-[11px] mt-0.5">{lbl}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          )}

          <Text className="text-text-primary text-base font-medium px-5 mb-3">
            Upcoming events
          </Text>

          <View className="mx-5 bg-surface rounded-2xl overflow-hidden">
            {events.map((event, index) => (
              <TouchableOpacity
                key={event.id}
                className={`flex-row items-center gap-3 px-4 py-3.5 ${
                  index < events.length - 1 ? 'border-b border-border' : ''
                }`}
                activeOpacity={0.7}
                onPress={() => router.push(`/event/${event.id}`)}
              >
                <View className="w-10 h-10 rounded-xl bg-background items-center justify-center">
                  <Text className="text-lg">{event.emoji}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-text-secondary text-sm font-medium">{event.title}</Text>
                  <Text className="text-text-muted text-xs mt-0.5">{event.date}</Text>
                </View>
                <View
                  className="px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: event.type_color + '22' }}
                >
                  <Text className="text-[11px] font-medium" style={{ color: event.type_text }}>
                    {event.type}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}
