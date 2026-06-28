// src/hooks/useLocation.ts
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
}

const DEFAULT_LOCATION: UserLocation = { lat: 10.3157, lng: 123.8854, city: 'Cebu City' };

export function useLocation() {
  const [location, setLocation] = useState<UserLocation>(DEFAULT_LOCATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission denied — using default location.');
          setLoading(false);
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low, // Coarse is fine
        });

        // Reverse geocode for city name
        const geocode = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });

        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          city: geocode[0]?.city ?? geocode[0]?.region ?? 'Your Location',
        });
      } catch (e) {
        setError('Could not get location. Using default.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { location, loading, error };
}
