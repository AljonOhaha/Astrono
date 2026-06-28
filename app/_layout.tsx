import '../global.css';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { authService } from '../services/authService';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.body.style.backgroundColor = '#09090B';
  document.documentElement.style.backgroundColor = '#09090B';
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    authService.getSession().then((result) => {
      setHasSession(!!result.session);
      setSessionLoaded(true);
    });

    const {
      data: { subscription },
    } = authService.onAuthStateChange((session) => {
      setHasSession(!!session);
      setSessionLoaded(true);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!sessionLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!hasSession && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (hasSession && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [sessionLoaded, hasSession, segments, router]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#09090B' } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="event/[id]" />
    </Stack>
  );
}
