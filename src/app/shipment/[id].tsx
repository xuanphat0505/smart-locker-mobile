import React from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import { useLockerStore } from "@/store/useLockerStore";
import { SHADOW } from "@/constants/theme";
import { formatDateTime } from "@/utils/format";

// Màn hình Chi Tiết Bưu Phẩm chuẩn theo Screen 4 trong bản thiết kế mẫu
export default function ShipmentDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { shipments } = useLockerStore();

  const shipment = shipments.find((s) => s.id === params.id) || shipments[0];
  const canUnlock = shipment.status === "ready" || shipment.status === "overdue";

  // Mở màn hình nhận hàng với mã OTP
  const handleOpenPickup = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode || "788011",
        locker: shipment.lockerCode || "01",
        stationCode: shipment.stationCode || "LK-S101-01",
      },
    });
  };

  const remainingHours = Math.max(
    1,
    Math.round(shipment.expiresInMinutes / 60),
  );

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header đỉnh: Nút quay lại + Tiêu đề + Icon menu */}
      <View className="flex-row justify-between items-center px-5 mb-3">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-white">
          Chi Tiết Bưu Phẩm
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {}}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="ellipsis-horizontal" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
      >
        {/* Tên đơn vị vận chuyển & Mã vận đơn */}
        <View className="mb-4">
          <Text className="text-[20px] font-hanken-extrabold text-white mb-0.5">
            {shipment.carrier || "Shopee Express"}
          </Text>
          <Text className="text-[13px] font-geist text-on-surface-variant">
            {shipment.trackingCode}
          </Text>
        </View>

        {/* Khối hình ảnh 3D mô phỏng kiện hàng */}
        <View className="items-center justify-center my-4 py-8 bg-surface-elevated/40 rounded-3xl border border-outline/50">
          <View
            style={{
              width: 140,
              height: 90,
              borderRadius: 12,
              overflow: "hidden",
              shadowColor: "#FF6A00",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <LinearGradient
              colors={["#E66E00", "#A84400"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 8 }}
            >
              <View className="w-8 h-1 bg-white/40 rounded-full mb-1.5" />
              <Text className="text-[11px] font-hanken-extrabold text-white tracking-wider uppercase">
                {shipment.carrier || "Shopee Express"}
              </Text>
            </LinearGradient>
          </View>
        </View>

        {/* Thẻ trạng thái & Thời hạn */}
        <View className="flex-row justify-between items-center bg-surface-elevated rounded-xl p-3.5 mb-5 border border-outline">
          <View className="flex-row items-center bg-primary/12 px-2.5 py-1 rounded-md">
            <View className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
            <Text className="text-[11px] font-geist-semibold text-primary tracking-[0.4px]">
              {shipment.status === "ready"
                ? "CHỜ NHẬN TẠI TỦ"
                : shipment.status === "delivered"
                  ? "ĐÃ NHẬN"
                  : "QUÁ HẠN LƯU TỦ"}
            </Text>
          </View>

          <Text className="text-[11px] font-geist text-warning">
            Còn {remainingHours}h
          </Text>
        </View>

        {/* Bảng thông số chi tiết của bưu phẩm */}
        <View className="bg-surface-elevated rounded-2xl p-4 border border-outline">
          {/* Ngăn tủ */}
          <View className="flex-row justify-between items-center py-2.5 border-b border-outline/60">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Ngăn tủ
            </Text>
            <View className="flex-row items-center">
              <Text className="text-[14px] font-geist-bold text-white mr-1.5">
                #{shipment.lockerCode}
              </Text>
              <View className="bg-primary px-1.5 py-0.5 rounded">
                <Text className="text-[9px] font-geist-bold text-white uppercase">
                  Cỡ {shipment.lockerSize}
                </Text>
              </View>
            </View>
          </View>

          {/* Trọng lượng */}
          <View className="flex-row justify-between items-center py-2.5 border-b border-outline/60">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Trọng lượng
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              {shipment.weight || "1.2 kg"}
            </Text>
          </View>

          {/* Đơn vị giao */}
          <View className="flex-row justify-between items-center py-2.5 border-b border-outline/60">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Đơn vị giao
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              {shipment.carrier || "Shopee Express"}
            </Text>
          </View>

          {/* Thời gian gửi vào tủ */}
          <View className="flex-row justify-between items-center py-2.5 border-b border-outline/60">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Thời gian gửi vào tủ
            </Text>
            <Text className="text-[13px] font-geist-semibold text-white">
              {formatDateTime(shipment.createdAt)}
            </Text>
          </View>

          {/* Hạn lấy */}
          <View className="flex-row justify-between items-center py-2.5">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              Hạn lấy
            </Text>
            <Text className="text-[13px] font-geist-semibold text-warning">
              {formatDateTime(new Date(Date.now() + shipment.expiresInMinutes * 60000).toISOString())}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Nút hành động cố định ở đáy */}
      {canUnlock && (
        <View
          className="absolute bottom-0 left-0 right-0 p-5 bg-background/90 border-t border-outline/40"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleOpenPickup}
            className="flex-row items-center justify-center bg-primary py-4 rounded-xl border border-[#FF8A1F]/30"
            style={SHADOW.tactile}
          >
            <Ionicons name="lock-open" size={17} color="#FFFFFF" className="mr-2" />
            <Text className="text-[14px] font-hanken-bold text-white tracking-[0.5px] ml-1">
              MỞ KHÓA TỦ TRỰC TIẾP
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
