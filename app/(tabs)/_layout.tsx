import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { CalendarIcon } from '../../components/icons/CalendarIcon';
import { HomeIcon } from '../../components/icons/HomeIcon';
import { StarIcon } from '../../components/icons/StarIcon';
import { TelescopeIcon } from '../../components/icons/TelescopeIcon';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#09090B',
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 84 : 64,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: '#FAFAFA',
        tabBarInactiveTintColor: '#52525B',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color }) => <CalendarIcon color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="sky"
        options={{
          title: 'Tonight',
          tabBarIcon: ({ color }) => <TelescopeIcon color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Stella',
          tabBarIcon: ({ color }) => <StarIcon color={color} size={22} />,
        }}
      />
    </Tabs>
  );
}
