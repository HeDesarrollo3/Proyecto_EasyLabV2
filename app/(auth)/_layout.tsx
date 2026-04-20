import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register-1" options={{ headerShown: false }} />
      <Stack.Screen name="register-2" options={{ headerShown: false }} />
      <Stack.Screen name="register-3" options={{ headerShown: false }} />
      <Stack.Screen name="verify-email" options={{ headerShown: false }} />
      <Stack.Screen name="recover-1" options={{ headerShown: false }} />
      <Stack.Screen name="recover-2" options={{ headerShown: false }} />
      <Stack.Screen name="recover-3" options={{ headerShown: false }} />
      <Stack.Screen name="register-success" options={{ headerShown: false }} />
      <Stack.Screen name="recover-success" options={{ headerShown: false }} />
    </Stack>
  );
}
