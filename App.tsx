/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet, useColorScheme, View, Text, PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const [coords, setCoords] = React.useState<{ latitude: number | null; longitude: number | null }>({
    latitude: null,
    longitude: null,
  });
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const requestPermission = async (): Promise<boolean> => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        // iOS only
        // @ts-ignore - community API supports requestAuthorization on iOS
        const auth = await (Geolocation as any).requestAuthorization?.('whenInUse');
        return auth === 'granted';
      }
    };

    const getLocation = async () => {
      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setError('Location permission denied');
        return;
      }
      console.log('Getting location...::', Geolocation);
      Geolocation.getCurrentPosition(
        position => {
          setCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setError(null);
        },
        e => setError(e.message),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
      );
    };

    getLocation();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.locationContainer}>
        {error ? (
          <Text style={styles.locationText}>Error: {error}</Text>
        ) : coords.latitude !== null && coords.longitude !== null ? (
          <Text style={styles.locationText}>
            Lat: {coords.latitude.toFixed(6)}  Lng: {coords.longitude.toFixed(6)}
          </Text>
        ) : (
          <Text style={styles.locationText}>Fetching location…</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  locationContainer: {
    padding: 16,
  },
  locationText: {
    fontSize: 16,
  },
});

export default App;
