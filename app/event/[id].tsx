import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BackIcon } from '../../components/icons/BackIcon';
import { BellIcon } from '../../components/icons/BellIcon';
import { supabase } from '../../services/supabase';

type Event = {
  id: string;
  title: string;
  date: string;
  end_date: string;
  emoji: string;
  type: string;
  time: string;
  description: string;
};

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  async function fetchEvent() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && data) setEvent(data);
    setLoading(false);
  }

  function getDaysUntil(dateStr: string) {
    const today = new Date();
    const eventDate = new Date(dateStr);
    const diff = Math.ceil(
      (eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff > 0 ? `${diff} days away` : 'Today';
  }

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#A5B4FC" />
      </View>
    );
  }

  if (!event) {
    return (
      <View className="flex-1 bg-background px-5 pt-14">
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <BackIcon color="#71717A" />
        </TouchableOpacity>
        <Text className="text-text-secondary">Event not found.</Text>
      </View>
    );
  }

  const stats = [
    { label: 'Type', value: event.type },
    { label: 'Countdown', value: getDaysUntil(event.date) },
    { label: 'Best time', value: event.time },
    {
      label: 'Ends',
      value: new Date(event.end_date + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity className="px-5 pt-14 pb-4" onPress={() => router.back()}>
        <BackIcon color="#71717A" />
      </TouchableOpacity>

      <View className="items-center py-8 mb-2">
        <Text className="text-6xl">{event.emoji}</Text>
      </View>

      <View className="px-5">
        <Text className="text-text-primary text-2xl font-semibold mb-2">{event.title}</Text>
        <Text className="text-text-muted text-sm mb-5">
          {new Date(event.date + 'T00:00:00').toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
        <Text className="text-text-secondary text-sm leading-6 mb-8">{event.description}</Text>

        <View className="flex-row flex-wrap gap-2 mb-8">
          {stats.map(({ label, value }) => (
            <View key={label} className="w-[47%] bg-surface rounded-2xl p-4">
              <Text className="text-text-muted text-xs">{label}</Text>
              <Text className="text-text-primary text-sm font-medium mt-1.5">{value}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity className="bg-primary rounded-xl py-4 items-center flex-row justify-center gap-2">
          <BellIcon color="#FFFFFF" />
          <Text className="text-white text-sm font-semibold">Set reminder</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
