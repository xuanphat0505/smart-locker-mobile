import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import {
  useLockerStore,
  ShipmentItem,
} from "@/store/useLockerStore";
import {
  ResidentHeroCard,
  SearchScanBar,
  ShipmentCard,
} from "@/components/molecules";
import { IconButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";

// Màn hình trang chủ bảng điều khiển dành riêng cho Cư Dân
export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuthStore();
  const { shipments } = useLockerStore();
  const [searchQuery, setSearchQuery] = useState("");

  const readyShipment = shipments.find((s) => s.status === "ready");
  const filteredShipments = shipments.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Mở màn hình nhận hàng OTP
  const handleOpenPickup = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode,
        locker: shipment.lockerCode,
      },
    });
  };

  // Chuyển tới màn hình chi tiết bưu phẩm
  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Header trên cùng: Avatar, Tên Cư Dân & Thông báo */}
        <View className="flex-row justify-between items-center mb-2">
          <View className="flex-row items-center">
            <View className="relative mr-3">
              <View className="w-11 h-11 rounded-full bg-surface-elevated justify-center items-center border-[1.5px] border-outline">
                <Ionicons
                  name="person"
                  size={20}
                  color={COLORS.primary}
                />
              </View>
              <View className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-background" />
            </View>

            <View className="justify-center">
              <Text className="text-[12px] font-hanken text-on-surface-variant">
                Xin chào cư dân,
              </Text>
              <Text className="text-[17px] font-hanken-extrabold text-white">
                {user.name || "Cư Dân"}
              </Text>
            </View>
          </View>

          <IconButton
            icon={
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#FFFFFF"
              />
            }
            onPress={() => {}}
            size="sm"
          />
        </View>

        {/* Thanh phụ đề địa chỉ căn hộ & Tòa nhà */}
        <View className="flex-row items-center bg-surface-elevated px-3 py-1.5 rounded-md mb-5 self-start border border-outline">
          <Ionicons
            name="home-outline"
            size={14}
            color={COLORS.primary}
          />
          <Text className="text-[12px] font-hanken text-on-surface ml-1.5">
            {user.buildingName || "Chung cư Smart Locker"} • Căn hộ: {user.apartment || "Chưa cập nhật"}
          </Text>
        </View>

        {/* Thẻ Hero thông báo có hàng đến nếu có đơn sẵn sàng */}
        {readyShipment && (
          <ResidentHeroCard
            shipment={readyShipment}
            onOpenLocker={handleOpenPickup}
          />
        )}

        {/* Thanh tìm kiếm và quét mã nhanh */}
        <SearchScanBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onScanPress={() => router.push("/(tabs)/scan")}
          placeholder="Tìm bưu phẩm, mã vận đơn..."
          className="mb-5"
        />

        {/* Tiêu đề mục bưu phẩm gần đây */}
        <View className="flex-row justify-between items-center mb-3.5">
          <Text className="text-[16px] font-hanken-bold text-white">
            Bưu Phẩm Của Bạn
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/shipments")}
            className="flex-row items-center"
          >
            <Text className="text-[13px] font-hanken-bold text-primary mr-0.5">
              Xem tất cả
            </Text>
            <Ionicons
              name="chevron-forward"
              size={14}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Danh sách các bưu phẩm */}
        {filteredShipments.length === 0 ? (
          <View className="bg-surface rounded-xl p-8 items-center justify-center border border-outline/40 my-2">
            <Ionicons name="cube-outline" size={40} color={COLORS.onSurfaceSubtle} />
            <Text className="text-[14px] font-hanken text-on-surface-variant mt-2 text-center">
              Hiện tại bạn chưa có kiện hàng nào tại tủ đồ
            </Text>
          </View>
        ) : (
          filteredShipments.map((item) => (
            <ShipmentCard
              key={item.id}
              item={item}
              onPress={handleSelectShipment}
              onQuickAction={
                item.status === "ready" || item.status === "overdue"
                  ? handleOpenPickup
                  : undefined
              }
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
