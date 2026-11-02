import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import LottieView from "lottie-react-native";
import { COLORS } from "@/constants/theme";

interface OfflineScreenProps {
  onRetry: () => Promise<boolean>;
}

// Màn hình phủ toàn ứng dụng khi thiết bị mất mạng, tự ẩn khi có mạng lại và cho phép kiểm tra lại thủ công
export const OfflineScreen: React.FC<OfflineScreenProps> = ({ onRetry }) => {
  const [checking, setChecking] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);

  // Chỉ nạp file animation lớn khi màn hình này thật sự hiện ra lần đầu
  const animationSource = useMemo(
    () => require("../../../assets/lotties/T-rex.json"),
    [],
  );

  // Kiểm tra lại mạng và báo người dùng nếu vẫn chưa có kết nối
  const handleRetry = async () => {
    setChecking(true);
    setStillOffline(false);
    const isOnline = await onRetry().catch(() => false);
    setStillOffline(!isOnline);
    setChecking(false);
  };

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.background, zIndex: 100 }]}
      className="items-center justify-center px-8"
      accessibilityViewIsModal
    >
      <LottieView
        source={animationSource}
        autoPlay
        loop
        style={{ width: 320, height: 160 }}
      />
      <Text className="text-[20px] font-hanken-extrabold text-slate-900 text-center mt-4 mb-1.5">
        No internet connection
      </Text>
      <Text className="text-[13px] font-hanken text-slate-500 text-center leading-5 max-w-[280px]">
        Check your Wi-Fi or mobile data, then try again.
      </Text>
      {stillOffline && (
        <Text className="text-[12px] font-hanken-bold text-red-500 text-center mt-3">
          Still no connection
        </Text>
      )}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleRetry}
        disabled={checking}
        accessibilityRole="button"
        className="mt-6 min-w-[140px] items-center px-6 py-3.5 rounded-full bg-white border border-slate-200"
      >
        {checking ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Text className="text-[13px] font-hanken-bold text-slate-800">Try again</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};
