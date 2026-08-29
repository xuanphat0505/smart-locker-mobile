import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";
import { StatusChip } from "@/components/atoms/StatusChip";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình nhật ký lịch sử giao nhận
export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentRole } = useAuthStore();
  const { shipments, manifestItems } = useLockerStore();

  const isResident = currentRole === "RESIDENT";

  const residentHistory = shipments.filter(
    (s) => s.status === "delivered" || s.status === "ready",
  );
  const shipperHistory = manifestItems;

  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Tiêu đề trang */}
      <View className="px-5 mb-4">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          {isResident ? "Nhật Ký Nhận Hàng" : "Lịch Sử Giao Ca Này"}
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant">
          {isResident
            ? "Lịch sử mở khóa tủ và các bưu phẩm đã hoàn tất nhận"
            : "Tổng kết các kiện hàng đã gửi thành công vào các trạm tủ"}
        </Text>
      </View>

      {/* Thẻ tóm tắt chỉ số lịch sử */}
      <View
        className="flex-row bg-surface rounded-xl p-4 mx-5 border border-outline mb-4"
        style={SHADOW.card}
      >
        <View className="flex-1 items-center">
          <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1">
            {isResident ? "Đã Nhận Thành Công" : "Kiện Đã Vào Tủ"}
          </Text>
          <Text className="text-[17px] font-hanken-extrabold text-white">
            {isResident ? `${residentHistory.length} Kiện` : "12 Kiện"}
          </Text>
        </View>

        <View className="w-[1px] h-full bg-outline-variant" />

        <View className="flex-1 items-center">
          <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1">
            {isResident ? "Tủ Đã Mở" : "Tỷ Lệ Đúng Hạn"}
          </Text>
          <Text className="text-[17px] font-hanken-extrabold text-success">
            {isResident ? "100% Khóa Kín" : "98.5%"}
          </Text>
        </View>
      </View>

      {/* Danh sách nhật ký */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {isResident
          ? /* DANH SÁCH LỊCH SỬ CHO CƯ DÂN */
            residentHistory.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => handleSelectShipment(item)}
                className="bg-surface rounded-lg p-3.5 mb-2.5 border border-outline"
                style={SHADOW.card}
              >
                <View className="flex-row items-center">
                  <View className="w-9 h-9 rounded-md bg-surface-elevated justify-center items-center mr-2.5">
                    <Ionicons name="cube" size={18} color={COLORS.primary} />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text
                      className="text-[14px] font-hanken-bold text-white mb-0.5"
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text className="text-[11px] font-geist text-on-surface-variant">
                      {item.trackingCode}
                    </Text>
                  </View>
                  <StatusChip status={item.status} size="sm" />
                </View>

                <View className="h-[1px] bg-outline-variant my-2.5" />

                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center flex-1">
                    <Ionicons
                      name="location-outline"
                      size={13}
                      color={COLORS.onSurfaceVariant}
                    />
                    <Text className="text-[11px] font-hanken text-on-surface-variant ml-1">
                      {item.buildingName} • Ngăn #{item.lockerCode}
                    </Text>
                  </View>
                  <Text className="text-[11px] font-geist text-on-surface-subtle">
                    {item.createdAt}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          : /* DANH SÁCH LỊCH SỬ CHO SHIPPER */
            shipperHistory.map((manifest) => (
              <View
                key={manifest.id}
                className="bg-surface rounded-lg p-3.5 mb-2.5 border border-outline"
                style={SHADOW.card}
              >
                <View className="flex-row items-center">
                  <View className="w-9 h-9 rounded-md bg-surface-elevated justify-center items-center mr-2.5">
                    <Ionicons
                      name="barcode-outline"
                      size={18}
                      color={COLORS.primary}
                    />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text className="text-[14px] font-hanken-bold text-white">
                      {manifest.receiverName} ({manifest.apartment})
                    </Text>
                    <Text className="text-[11px] font-geist text-on-surface-variant">
                      {manifest.trackingCode}
                    </Text>
                  </View>
                  <View className="flex-row items-center bg-success/15 px-2 py-0.5 rounded-full">
                    <Ionicons
                      name="checkmark"
                      size={12}
                      color={COLORS.success}
                    />
                    <Text className="text-[10px] font-geist-semibold text-success ml-1">
                      ĐÃ GỬI
                    </Text>
                  </View>
                </View>

                <View className="h-[1px] bg-outline-variant my-2.5" />

                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center flex-1">
                    <Ionicons
                      name="business-outline"
                      size={13}
                      color={COLORS.onSurfaceVariant}
                    />
                    <Text className="text-[11px] font-hanken text-on-surface-variant ml-1">
                      {manifest.tower} • Gợi ý: Cỡ {manifest.suggestedSize} (
                      {manifest.weight})
                    </Text>
                  </View>
                  <Text className="text-[11px] font-geist text-on-surface-subtle">
                    {manifest.carrier}
                  </Text>
                </View>
              </View>
            ))}
      </ScrollView>
    </View>
  );
}
