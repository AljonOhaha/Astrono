import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { ClockIcon } from '../../components/icons/ClockIcon';
import { MoonIcon } from '../../components/icons/MoonIcon';
import { supabase } from '../../services/supabase';

type MarkedDate = {
  marked?: boolean;
  dotColor?: string;
  selected?: boolean;
  selectedColor?: string;
};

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

const CALENDAR_THEME = {
  calendarBackground: '#09090B',
  dayTextColor: '#A1A1AA',
  todayTextColor: '#FAFAFA',
  selectedDayBackgroundColor: '#27272A',
  selectedDayTextColor: '#FAFAFA',
  monthTextColor: '#FAFAFA',
  arrowColor: '#71717A',
  textDisabledColor: '#3F3F46',
  dotColor: '#818CF8',
  textDayFontSize: 14,
  textMonthFontSize: 17,
  textDayHeaderFontSize: 12,
  textDayHeaderFontWeight: '500' as const,
  backgroundColor: '#09090B',
};

export default function CalendarScreen() {
  const [events, setEvents] = useState<Event[]>([]);
  const [marked, setMarked] = useState<Record<string, MarkedDate>>({});
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    if (!error && data) {
      setEvents(data);
      const marks: Record<string, MarkedDate> = {};
      data.forEach((event: Event) => {
        marks[event.date] = { marked: true, dotColor: '#818CF8' };
      });
      setMarked(marks);
    }
    setLoading(false);
  }

  const selectedEvents = events.filter((e) => e.date === selected);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-5 pt-14 pb-4">
        <Text className="text-text-primary text-2xl font-semibold tracking-tight">Calendar</Text>
        <Text className="text-text-muted text-sm mt-1">Tap a date to see what&apos;s happening</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#A5B4FC" className="mt-10" />
      ) : (
        <>
          <View className="mx-5 bg-surface rounded-2xl overflow-hidden mb-6">
            <Calendar
              onDayPress={(day: DateData) => setSelected(day.dateString)}
              markedDates={{
                ...marked,
                ...(selected
                  ? {
                      [selected]: {
                        selected: true,
                        selectedColor: '#27272A',
                        marked: !!events.find((e) => e.date === selected),
                        dotColor: '#818CF8',
                      },
                    }
                  : {}),
              }}
              theme={CALENDAR_THEME}
            />
          </View>

          {selected !== '' && (
            <View className="px-5 mb-6">
              <Text className="text-text-primary text-base font-medium mb-3">
                {new Date(selected + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>

              {selectedEvents.length === 0 ? (
                <View className="bg-surface rounded-2xl p-8 items-center">
                  <MoonIcon color="#71717A" />
                  <Text className="text-text-secondary text-sm font-medium mt-3 mb-1">
                    Nothing scheduled
                  </Text>
                  <Text className="text-text-muted text-sm text-center">
                    A quiet night under the stars
                  </Text>
                </View>
              ) : (
                selectedEvents.map((event) => (
                  <View
                    key={event.id}
                    className="bg-surface rounded-2xl p-4 mb-2 flex-row gap-3"
                  >
                    <Text className="text-2xl">{event.emoji}</Text>
                    <View className="flex-1">
                      <Text className="text-text-primary text-base font-medium mb-1">
                        {event.title}
                      </Text>
                      <View className="flex-row items-center gap-1.5 mb-2">
                        <ClockIcon size={12} color="#71717A" />
                        <Text className="text-text-tertiary text-xs">{event.time}</Text>
                      </View>
                      <Text className="text-text-muted text-sm leading-5">{event.description}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          <Text className="text-text-primary text-base font-medium px-5 mb-3">All events</Text>
          <View className="mx-5 bg-surface rounded-2xl overflow-hidden">
            {events.map((event, index) => (
              <TouchableOpacity
                key={event.id}
                className={`flex-row items-center gap-3 px-4 py-3.5 ${
                  index < events.length - 1 ? 'border-b border-border' : ''
                }`}
                activeOpacity={0.7}
                onPress={() => setSelected(event.date)}
              >
                <Text className="text-xl w-8 text-center">{event.emoji}</Text>
                <View className="flex-1">
                  <Text className="text-text-secondary text-sm font-medium">{event.title}</Text>
                  <Text className="text-text-muted text-xs mt-0.5">
                    {new Date(event.date + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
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
