import React, { useCallback, useEffect, useState } from "react";
import { Stack, useRouter, type ErrorBoundaryProps } from "expo-router";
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
import {
  registerAndSyncPushToken,
  setupNotificationChannelsAsync,
  setupNotificationResponseListener,
} from "@/services/pushNotification";
import Toast from "react-native-toast-message";
import { toastConfig, showInfoToast } from "@/config/toastConfig";
import { useAccountSuspendedSocket } from "@/hooks/realtime/useAccountSuspendedSocket";
import { useNotificationSync } from "@/hooks/realtime/useNotificationSync";
import { AppErrorFallback } from "@/components/organisms/AppErrorFallback";
import { OfflineScreen } from "@/components/organisms/OfflineScreen";
import { AnimatedSplash } from "@/components/organisms/AnimatedSplash";
import { useNetworkStatus } from "@/hooks/app/useNetworkStatus";
import { isSafeActionUrl } from "@/utils/safeRoute";
import "@/global.css";

import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync().catch(() => {});

// Expo Router dùng hàm này làm ErrorBoundary chung cho mọi màn hình bên trong, người dùng thử lại mà không phải thoát app
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <AppErrorFallback error={error} onRetry={retry} />;
}

// Layout gốc của ứng dụng di động khởi tạo phông chữ và định tuyến Stack
export default function RootLayout() {
  const router = useRouter();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const clearSessionExpired = useAuthStore(
    (state) => state.clearSessionExpired,
  );

  const { isOffline, recheck } = useNetworkStatus();
  const [isSessionRestored, setIsSessionRestored] = useState(false);
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useAccountSuspendedSocket();
  useNotificationSync();

  const [fontsLoaded] = useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
    Geist_500Medium,
    Geist_600SemiBold,
  });

  // Khởi tạo phông chữ hệ thống và thiết lập kênh thông báo phần cứng
  useEffect(() => {
    if (fontsLoaded) {
      setupNotificationChannelsAsync().catch(() => {});
      useAuthStore
        .getState()
        .restoreSession()
        .finally(() => setIsSessionRestored(true));
    }
  }, [fontsLoaded]);

  // Ẩn splash gốc ngay khi màn chờ động đã vẽ xong khung đầu tiên để hai màn nối tiếp nhau không bị nháy
  const handleSplashShown = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Gỡ màn chờ động khỏi cây giao diện sau khi hiệu ứng mờ dần kết thúc
  const handleSplashFinish = useCallback(() => {
    setIsSplashVisible(false);
  }, []);

  // Đồng bộ mã push token thiết bị lên máy chủ khi phiên đăng nhập hoạt động
  useEffect(() => {
    if (isLoggedIn) {
      registerAndSyncPushToken().catch(() => {});
    }
  }, [isLoggedIn]);

  // Khi phiên hết hạn do refresh token bị từ chối thì báo người dùng và đưa về màn đăng nhập
  useEffect(() => {
    if (!sessionExpired) return;
    showInfoToast(
      "Session ended",
      "Your session has ended. Please sign in again.",
    );
    router.replace("/(auth)/login" as any);
    clearSessionExpired();
  }, [sessionExpired, clearSessionExpired, router]);

  // Lắng nghe sự kiện người dùng chạm vào cửa sổ thông báo trên thiết bị để điều hướng
  useEffect(() => {
    const subscription = setupNotificationResponseListener((data) => {
      const { isLoggedIn: hasSession, fetchProfile } = useAuthStore.getState();
      if (!hasSession) return;

      // Payload thông báo chỉ là tín hiệu, trạng thái duyệt luôn được lấy lại từ máy chủ
      if (
        data?.type === "RESIDENT_APPROVED" ||
        data?.type === "RESIDENT_REJECTED"
      ) {
        fetchProfile().catch(() => {});
      }

      if (isSafeActionUrl(data?.actionUrl)) {
        router.push(data.actionUrl as any);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [router]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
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
          <Stack.Screen
            name="locker/success"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="shipment/[id]" options={{ headerShown: false }} />
          <Stack.Screen
            name="security"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="issues/index"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="issues/[id]"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="issues/new"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="legal/[doc]"
            options={{ headerShown: false, animation: "slide_from_right" }}
          />
        </Stack>
        {isOffline ? <OfflineScreen onRetry={recheck} /> : null}
        <Toast config={toastConfig} position="bottom" />
        {isSplashVisible ? (
          <AnimatedSplash
            isReady={isSessionRestored}
            onShown={handleSplashShown}
            onFinish={handleSplashFinish}
          />
        ) : null}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
