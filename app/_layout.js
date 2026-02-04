import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/theme';
import useStore from '../stores/useStore';

export default function RootLayout() {
  const loadDemoData = useStore((s) => s.loadDemoData);

  useEffect(() => {
    // Load demo data on first launch
    loadDemoData();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="recipe-detail"
          options={{
            headerShown: true,
            headerTitle: 'Recipe',
            headerTintColor: Colors.primary,
            headerStyle: { backgroundColor: Colors.background },
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="add-item"
          options={{
            headerShown: true,
            headerTitle: 'Add Item',
            headerTintColor: Colors.primary,
            headerStyle: { backgroundColor: Colors.background },
            presentation: 'modal',
          }}
        />
      </Stack>
    </>
  );
}
