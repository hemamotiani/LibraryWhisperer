import { Stack } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/providers/auth-provider';
import { ScanProvider } from '@/providers/scan-provider';

export default function AppLayout() {
  const { isProfileLoading, tasteProfile } = useAuth();

  if (isProfileLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#36594b" size="large" />
      </View>
    );
  }

  const hasTasteProfile = Boolean(tasteProfile?.trim());

  return (
    <ScanProvider><Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!hasTasteProfile}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={hasTasteProfile}>
        <Stack.Screen name="index" />
        <Stack.Screen name="result" />
        <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
        <Stack.Screen name="book/[title]" options={{ presentation: 'modal' }} />
      </Stack.Protected>
    </Stack></ScanProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    backgroundColor: '#f5f1e8',
    flex: 1,
    justifyContent: 'center',
  },
});
