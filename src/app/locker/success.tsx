import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore } from "@/store/useLockerStore";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình thông báo giao dịch thành công phân tách luồng Shipper và Cư Dân
export default function LockerSuccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sessionDropOffHistory, prepareNextDelivery, currentLocker } =
    useLockerStore();
  const params = useLocalSearchParams<{
    trackingCode?: string;
    lockerCode?: string;
    otpCode?: string;
    mode?: string;
  }>();

  const isShipper = params.mode === "SHIPPER";
  const sessionCount = Math.max(sessionDropOffHistory.length, 1);

  // Xử lý khi Shipper chọn gửi tiếp đơn nữa
  const handleDropNextPackage = () => {
    prepareNextDelivery();
    router.replace("/locker/select");
  };

  // Xử lý khi Shipper xem bảng tổng kết phiên giao hàng
  const handleViewSessionSummary = () => {
    router.replace("/drop-off/summary");
  };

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
        <Text className="text-[22px] font-hanken-extrabold text-on-surface text-center mb-2">
          {isShipper
            ? "Parcel Deposited Successfully!"
            : "Parcel Picked Up Successfully!"}
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant text-center leading-5 px-4 mb-6">
          {isShipper
            ? "The door is closed. The resident has been notified and sent the pickup OTP."
            : "Sensors confirm the compartment is empty and the latch is securely locked."}
        </Text>

        {/* Phiếu biên nhận điện tử giao dịch Smart Locker */}
        <View
          className="bg-surface rounded-xl p-5 w-full border border-outline mb-7"
          style={SHADOW.card}
        >
          <View className="flex-row items-center mb-4">
            <Ionicons name="receipt-outline" size={18} color={COLORS.primary} />
            <Text className="text-[12px] font-geist-semibold text-primary tracking-[0.5px] ml-1.5">
              E-RECEIPT
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Tracking number
            </Text>
            <Text className="text-[13px] font-geist-semibold text-on-surface">
              {params.trackingCode || "SPX-539654"}
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Locker station
            </Text>
            <Text className="text-[13px] font-geist-semibold text-on-surface">
              {currentLocker?.name || "Smart Locker station"}
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Compartment used
            </Text>
            <Text className="text-[13px] font-geist-semibold text-on-surface">
              Box #{params.lockerCode || "--"}
            </Text>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row justify-between items-center">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Sensor status
            </Text>
            <View className="flex-row items-center">
              <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
              <Text className="text-[12px] font-geist-semibold text-success">
                Reed & IR Synced
              </Text>
            </View>
          </View>
        </View>

        {/* Các nút hành động phân tách nghiệp vụ */}
        <View className="w-full">
          {isShipper ? (
            <>
              {/* Nút gửi tiếp đơn cho Shipper giao nhiều kiện */}
              <GlowButton
                title="DEPOSIT ANOTHER PARCEL"
                onPress={handleDropNextPackage}
                variant="primary"
                size="lg"
                icon={<Ionicons name="add-circle" size={20} color="#FFFFFF" />}
                className="mb-3"
              />

              {/* Nút xem tổng kết phiên giao hàng */}
              <GlowButton
                title={`VIEW SESSION SUMMARY (${sessionCount} ${sessionCount === 1 ? "PARCEL" : "PARCELS"})`}
                onPress={handleViewSessionSummary}
                variant="secondary"
                size="md"
                icon={<Ionicons name="clipboard-outline" size={18} color={COLORS.onSurface} />}
              />
            </>
          ) : (
            <>
              {/* Nút dành cho Cư Dân sau khi nhận hàng */}
              <GlowButton
                title="BACK TO HOME"
                onPress={() => router.replace("/(tabs)")}
                variant="primary"
                size="lg"
                icon={<Ionicons name="home" size={20} color="#FFFFFF" />}
                className="mb-3"
              />

              <GlowButton
                title="VIEW MY PARCELS"
                onPress={() => router.replace("/(tabs)/shipments")}
                variant="secondary"
                size="md"
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
