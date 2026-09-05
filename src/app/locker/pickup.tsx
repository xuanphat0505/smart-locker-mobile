import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useLockerStore } from "@/store/useLockerStore";
import { LockerStationVisual } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình Mở Khóa Tủ chuẩn theo Screen 5 & 6 của bản thiết kế mẫu
export default function LockerPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    otp?: string;
    locker?: string;
    stationCode?: string;
  }>();
  const { verifyOtpAndUnlock } = useLockerStore();

  const [step, setStep] = useState<"verifying" | "unlocked">("verifying");
  const lockerCode = params.locker || "01";
  const targetStation = params.stationCode || "LK-S101-01";
  const otpCode = params.otp || "788011";

  // Tự động mô phỏng tiến trình xác thực danh tính và mở khóa tủ
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        await verifyOtpAndUnlock(otpCode, targetStation);
      } catch {}
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
      setStep("unlocked");
    }, 1800);

    return () => clearTimeout(timer);
  }, [otpCode, targetStation, verifyOtpAndUnlock]);

  // Hoàn tất lấy hàng và trở về trang chủ
  const handleDone = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    router.replace("/(tabs)");
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header đỉnh: Nút quay lại + Tiêu đề + Icon sóng tín hiệu */}
      <View className="flex-row justify-between items-center px-5 mb-2">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-[17px] font-hanken-extrabold text-white">
            Mở Khóa Tủ
          </Text>
          <Text className="text-[11px] font-geist text-on-surface-variant">
            Ngăn #{lockerCode} · Cỡ S
          </Text>
        </View>

        <View className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline">
          <Ionicons name="wifi" size={17} color={COLORS.primary} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Mô phỏng đồ họa trạm tủ 3D ngăn mở */}
        <LockerStationVisual activeSlot={lockerCode} carrier="Shopee Express" />

        {/* Trạng thái xác thực / đã mở khóa */}
        <View className="items-center my-4">
          {step === "verifying" ? (
            <>
              <View className="w-16 h-16 rounded-full bg-primary/15 border border-primary/40 justify-center items-center mb-3" style={SHADOW.tactile}>
                <Ionicons name="lock-closed" size={28} color={COLORS.primary} />
              </View>
              <Text className="text-[18px] font-hanken-extrabold text-white mb-0.5">
                Xác thực danh tính
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-variant">
                Đang kiểm tra quyền truy cập...
              </Text>
            </>
          ) : (
            <>
              <View className="w-16 h-16 rounded-full bg-success/15 border border-success/40 justify-center items-center mb-3" style={SHADOW.tactile}>
                <Ionicons name="lock-open" size={28} color={COLORS.success} />
              </View>
              <Text className="text-[18px] font-hanken-extrabold text-white mb-0.5">
                Đã mở khóa!
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-variant">
                Lấy bưu phẩm của bạn
              </Text>
            </>
          )}
        </View>

        {/* Danh sách các bước kiểm tra phần cứng */}
        <View className="bg-surface-elevated rounded-2xl p-4 border border-outline mb-6">
          {/* Bước 1: Kết nối trạm tủ */}
          <View className="flex-row items-center py-2.5 border-b border-outline/50">
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text className="text-[13px] font-hanken text-white ml-2.5">
              Kết nối trạm tủ
            </Text>
          </View>

          {/* Bước 2: Xác thực người dùng */}
          <View className="flex-row items-center py-2.5 border-b border-outline/50">
            {step === "verifying" ? (
              <View className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent ml-0.5 animate-spin" />
            ) : (
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            )}
            <Text className="text-[13px] font-hanken text-white ml-2.5">
              Xác thực người dùng
            </Text>
          </View>

          {/* Bước 3: Mở khóa ngăn tủ */}
          <View className="flex-row items-center py-2.5">
            {step === "unlocked" ? (
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            ) : (
              <Ionicons name="ellipse-outline" size={18} color={COLORS.onSurfaceSubtle} />
            )}
            <Text
              className={`text-[13px] font-hanken ml-2.5 ${
                step === "unlocked" ? "text-white" : "text-on-surface-subtle"
              }`}
            >
              Mở khóa ngăn tủ
            </Text>
          </View>
        </View>

        {/* Nút hoàn tất khi đã mở khóa */}
        {step === "unlocked" && (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleDone}
            className="flex-row items-center justify-center bg-surface py-3.5 rounded-xl border border-outline"
            style={SHADOW.tactile}
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              Hoàn tất
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}
