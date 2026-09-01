import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";
import { StatusChip } from "@/components/atoms/StatusChip";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình nhật ký lịch sử nhận hàng dành riêng cho Cư Dân
export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shipments } = useLockerStore();

  const residentHistory = shipments.filter(
    (s) => s.status === "delivered" || s.status === "ready",
  );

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
          Nhật Ký Nhận Hàng
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant">
          Lịch sử mở khóa tủ và các bưu phẩm đã hoàn tất nhận
        </Text>
      </View>

      {/* Thẻ tóm tắt chỉ số lịch sử */}
      <View
        className="flex-row bg-surface rounded-xl p-4 mx-5 border border-outline mb-4"
        style={SHADOW.card}
      >
        <View className="flex-1 items-center">
          <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1">
            Đã Nhận Thành Công
          </Text>
          <Text className="text-[17px] font-hanken-extrabold text-white">
            {residentHistory.length} Kiện
          </Text>
        </View>

        <View className="w-[1px] h-full bg-outline-variant" />

        <View className="flex-1 items-center">
          <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1">
            Tình Trạng Tủ
          </Text>
          <Text className="text-[17px] font-hanken-extrabold text-success">
            An Toàn 100%
          </Text>
        </View>
      </View>

      {/* Danh sách nhật ký */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {residentHistory.length === 0 ? (
          <View className="bg-surface rounded-xl p-10 items-center justify-center border border-outline/40 my-6">
            <Ionicons name="time-outline" size={44} color={COLORS.onSurfaceSubtle} />
            <Text className="text-[15px] font-hanken-bold text-white mt-3">
              Chưa có lịch sử nhận hàng
            </Text>
            <Text className="text-[13px] font-hanken text-on-surface-variant mt-1 text-center">
              Các kiện hàng sau khi nhận sẽ được lưu vết đầy đủ tại đây
            </Text>
          </View>
        ) : (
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
        )}
      </ScrollView>
    </View>
  );
}
