import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  HankenGrotesk_400Regular,
  HankenGrotesk_700Bold,
  HankenGrotesk_800ExtraBold,
} from "@expo-google-fonts/hanken-grotesk";
import { Geist_500Medium, Geist_600SemiBold } from "@expo-google-fonts/geist";
import { COLORS } from "@/constants/theme";
import { useAuthStore } from "@/store/useAuthStore";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/config/toastConfig";
import "@/global.css";

import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync().catch(() => {});

// Layout gốc của ứng dụng di động khởi tạo phông chữ và định tuyến Stack
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
    Geist_500Medium,
    Geist_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      useAuthStore
        .getState()
        .restoreSession()
        .finally(() => {
          SplashScreen.hideAsync().catch(() => {});
        });
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={COLORS.background} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
            animation: "fade_from_bottom",
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="drop-off/scan"
            options={{ headerShown: false, animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="drop-off/summary"
            options={{ headerShown: false, animation: "fade" }}
          />
          <Stack.Screen name="locker/select" options={{ headerShown: false }} />
          <Stack.Screen
            name="locker/interaction"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="locker/pickup" options={{ headerShown: false }} />
          <Stack.Screen name="locker/success" options={{ headerShown: false }} />
          <Stack.Screen name="shipment/[id]" options={{ headerShown: false }} />
          <Stack.Screen
            name="security"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
        </Stack>
        <Toast config={toastConfig} position="bottom" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
