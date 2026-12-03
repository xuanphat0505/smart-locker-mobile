import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, Share } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { useLockerStore } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình Bảng Delivery Session Summary Hàng Loạt dành cho Tài Xế Shipper
export default function DropOffSessionSummaryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    sessionDropOffHistory,
    resetDropOffSession,
    shipperName,
    shipperPhone,
    isShipperVerified,
    currentLocker,
  } = useLockerStore(
    useShallow((state) => ({
      sessionDropOffHistory: state.sessionDropOffHistory,
      resetDropOffSession: state.resetDropOffSession,
      shipperName: state.shipperName,
      shipperPhone: state.shipperPhone,
      isShipperVerified: state.isShipperVerified,
      currentLocker: state.currentLocker,
    })),
  );

  // Danh sách đơn thật của phiên giao hiện tại, đơn mới nhất ở đầu
  const items = sessionDropOffHistory;
  const courierLabel = shipperName || shipperPhone;

  // Chia sẻ hoặc lưu biên bản phiên giao
  const handleSaveProof = async () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);

    const textContent = items
      .map(
        (it, idx) =>
          `${idx + 1}. [${it.trackingCode}] -> Apt ${it.apartment} -> Box #${it.lockerCode} • Parcel ${it.lockerSize}`
      )
      .join("\n");

    try {
      await Share.share({
        title: "Smart Locker Delivery Report",
        message: `Smart Locker Delivery Report - ${currentLocker?.name || "Smart Locker"}\nTotal: ${items.length} parcel(s)\n\n${textContent}\n\nLatch lock confirmed by sensors.`,
      });
    } catch {
      // Người dùng đóng hộp chia sẻ không ném lỗi, nên vào đây là lỗi thật và báo đúng sự thật
      Alert.alert(
        "Unable to share",
        "The delivery report could not be shared. Please try again."
      );
    }
  };

  // Hoàn tất phiên giao hàng và quay về màn hình Login
  const handleFinishSession = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);

    resetDropOffSession();
    router.replace("/(auth)/login");
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 16 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 30,
        }}
      >
        {/* Header trên cùng */}
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-success/20 justify-center items-center border-2 border-success mb-3">
            <Ionicons name="checkmark-done" size={32} color={COLORS.success} />
          </View>
          <Text className="text-[22px] font-hanken-extrabold text-on-surface text-center">
            Delivery Session Summary
          </Text>
          <Text className="text-[13px] font-hanken text-on-surface-variant text-center mt-1">
            {items.length > 0
              ? `Successfully deposited ${items.length} parcel(s) into the locker`
              : "No parcels deposited in this session yet"}
          </Text>
        </View>

        {/* Thẻ thông tin trạm tủ & phiên giao */}
        <View
          className="bg-surface rounded-xl p-4 border border-outline mb-5"
          style={SHADOW.card}
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1 mr-2">
              <Ionicons name="business" size={18} color={COLORS.primary} />
              <Text
                className="flex-1 text-[14px] font-hanken-bold text-on-surface ml-2"
                numberOfLines={2}
              >
                {currentLocker?.name || "Smart Locker station"}
              </Text>
            </View>
            <View className="bg-primary/15 px-2.5 py-1 rounded-full">
              <Text
                className="text-[11px] font-geist-semibold text-primary"
                numberOfLines={1}
              >
                {currentLocker?.code || "--"}
              </Text>
            </View>
          </View>

          <View className="h-[1px] bg-outline-variant my-2" />

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Carrier:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-on-surface">
              {items[0]?.carrier || "—"}
            </Text>
          </View>

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Courier:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-primary">
              {courierLabel
                ? `${courierLabel}${isShipperVerified ? " (Verified)" : ""}`
                : "—"}
            </Text>
          </View>

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Total parcels:
            </Text>
            <Text className="text-[12px] font-geist-bold text-success">
              {items.length} deposited
            </Text>
          </View>
        </View>

        {/* Danh sách các kiện hàng đã gửi trong phiên */}
        <View className="mb-6">
          <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
            Delivered Parcels ({items.length})
          </Text>

          <View className="gap-2.5">
            {items.map((pkg, index) => (
              <View
                key={pkg.id || index}
                className="bg-surface rounded-lg p-3.5 border border-outline"
                style={SHADOW.card}
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-6 h-6 rounded-full bg-surface-elevated justify-center items-center mr-2 border border-outline">
                      <Text className="text-[11px] font-geist-bold text-primary">
                        {index + 1}
                      </Text>
                    </View>
                    <Text
                      className="text-[13px] font-geist-semibold text-on-surface"
                      numberOfLines={1}
                    >
                      {pkg.trackingCode}
                    </Text>
                  </View>
                  <View className="flex-row items-center bg-success/15 px-2 py-0.5 rounded-full">
                    <Ionicons
                      name="checkmark-circle"
                      size={12}
                      color={COLORS.success}
                    />
                    <Text className="text-[10px] font-geist-semibold text-success ml-1">
                      DEPOSITED
                    </Text>
                  </View>
                </View>

                <View className="flex-row justify-between items-center bg-surface-elevated px-2.5 py-1.5 rounded-md">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="home-outline"
                      size={13}
                      color={COLORS.onSurfaceVariant}
                    />
                    <Text className="text-[12px] font-hanken text-on-surface-variant ml-1">
                      {pkg.apartment || "—"}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons
                      name="cube-outline"
                      size={13}
                      color={COLORS.primary}
                    />
                    <Text className="text-[12px] font-geist-semibold text-primary ml-1">
                      Box #{pkg.lockerCode} • Parcel {pkg.lockerSize}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Các nút tác vụ */}
        <View className="gap-3 mt-2">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSaveProof}
            className="flex-row items-center justify-center bg-surface-elevated py-3.5 rounded-lg border border-outline"
          >
            <Ionicons
              name="share-social-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text className="text-[14px] font-hanken-bold text-primary ml-2">
              SAVE / SHARE DELIVERY REPORT
            </Text>
          </TouchableOpacity>

          <GlowButton
            title="FINISH & LEAVE LOCKER"
            onPress={handleFinishSession}
            variant="primary"
            size="lg"
            icon={<Ionicons name="log-out-outline" size={20} color={COLORS.onPrimary} />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
