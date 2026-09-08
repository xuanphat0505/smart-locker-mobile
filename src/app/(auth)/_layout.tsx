import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../constants/theme';

// Layout Stack cho luồng xác thực đăng nhập và đăng ký cư dân
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register-resident" options={{ headerShown: false }} />
      <Stack.Screen name="approval-status" options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      <Stack.Screen name="reset-password" options={{ headerShown: false }} />
    </Stack>
  );
}
