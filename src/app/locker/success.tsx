import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình thông báo giao dịch thành công cho cả luồng gửi hàng và nhận hàng
export default function LockerSuccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    trackingCode?: string;
    lockerCode?: string;
    otpCode?: string;
    mode?: string;
  }>();

  const isShipper = params.mode === "SHIPPER";

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 20 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          alignItems: "center",
          paddingBottom: 40,
        }}
      >
        {/* Biểu tượng thành công phát sáng xanh lục bảo */}
        <View className="my-6" style={SHADOW.glowSuccess}>
          <View className="w-22 h-22 rounded-full bg-success justify-center items-center border-4 border-[#34D399]">
            <Ionicons name="checkmark" size={48} color="#FFFFFF" />
          </View>
        </View>

        {/* Tiêu đề trạng thái */}
        <Text className="text-[22px] font-hanken-extrabold text-white text-center mb-2">
          {isShipper
            ? "Gửi Hàng Vào Tủ Thành Công!"
            : "Nhận Bưu Phẩm Thành Công!"}
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant text-center leading-5 px-4 mb-6">
          {isShipper
            ? "Cửa tủ đã đóng kín. Hệ thống đã phát Push Notification và cấp mã OTP cho cư dân."
            : "Cảm biến xác nhận ngăn tủ đã trống và chốt điện từ đã khóa an toàn."}
        </Text>

        {/* Phiếu biên nhận điện tử giao dịch Smart Locker */}
        <View
          className="bg-surface rounded-xl p-5 w-full border border-outline mb-7"
          style={SHADOW.card}
        >
          <View className="flex-row items-center mb-4">
            <Ionicons name="receipt-outline" size={18} color={COLORS.primary} />
            <Text className="text-[12px] font-geist-semibold text-primary tracking-[0.5px] ml-1.5">
              BIÊN NHẬN ĐIỆN TỬ
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Mã vận đơn bưu phẩm
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              {params.trackingCode || "PKG-2026-00124"}
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Vị trí trạm tủ
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              Green Park Residence — Tòa A
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Ngăn tủ đã thao tác
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              Ngăn #{params.lockerCode || "04"}
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Trạng thái cảm biến
            </Text>
            <View className="flex-row items-center">
              <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
              <Text className="text-[12px] font-geist-semibold text-success">
                Reed & IR Đã Đồng Bộ
              </Text>
            </View>
          </View>
        </View>

        {/* Các nút hành động */}
        <View className="w-full">
          <GlowButton
            title="VỀ TRANG CHỦ"
            onPress={() => router.replace("/(tabs)")}
            variant="primary"
            size="lg"
            icon={<Ionicons name="home" size={20} color="#FFFFFF" />}
            className="mb-3"
          />

          <GlowButton
            title="XEM DANH SÁCH BƯU PHẨM"
            onPress={() => router.replace("/(tabs)/shipments")}
            variant="secondary"
            size="md"
          />
        </View>
      </ScrollView>
    </View>
  );
}
