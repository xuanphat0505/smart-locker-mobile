import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../constants/theme';

// Layout Stack cho luồng xác thực đăng nhập và đăng ký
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
      <Stack.Screen name="role-select" options={{ headerShown: false }} />
      <Stack.Screen name="register-resident" options={{ headerShown: false }} />
      <Stack.Screen name="register-shipper" options={{ headerShown: false }} />
    </Stack>
  );
}
