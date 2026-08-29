import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LockerStation } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

interface StationFleetCardProps {
  station: LockerStation;
  onSelectStation: (station: LockerStation) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ hiển thị trạm tủ trong mạng lưới khu đô thị với số lượng ngăn trống chi tiết
export const StationFleetCard: React.FC<StationFleetCardProps> = ({
  station,
  onSelectStation,
  className = "",
  style,
}) => {
  const totalAvailable =
    station.availableSmall + station.availableMedium + station.availableLarge;

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onSelectStation(station);
  };

  return (
    <View
      className={`bg-surface rounded-xl p-4 border border-outline mb-3.5 ${className}`}
      style={[SHADOW.card, style]}
    >
      {/* Hàng đỉnh: Icon tòa nhà, Tên trạm tủ và Khoảng cách */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-md bg-surface-elevated justify-center items-center mr-2.5 border border-outline">
          <Ionicons name="business" size={20} color={COLORS.primary} />
        </View>
        <View className="flex-1 mr-1.5">
          <Text className="text-[15px] font-hanken-bold text-white mb-0.5">
            {station.name}
          </Text>
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            {station.address}
          </Text>
        </View>
        <View className="flex-row items-center bg-primary/15 px-2 py-1 rounded-sm">
          <Ionicons name="navigate-outline" size={12} color={COLORS.primary} />
          <Text className="text-[10px] font-geist-semibold text-primary ml-1">
            {station.distance}
          </Text>
        </View>
      </View>

      <View className="h-[1px] bg-outline-variant my-3" />

      {/* Thống kê số lượng ngăn trống theo từng size S/M/L */}
      <View className="flex-row justify-between items-center mb-3.5">
        <View className="bg-surface-elevated rounded-md px-2.5 py-1.5 items-center flex-1 mr-1.5 border border-outline">
          <Text className="text-[10px] font-geist text-on-surface-subtle mb-0.5">
            Size S
          </Text>
          <Text
            className={`text-[12px] font-geist-semibold ${
              station.availableSmall === 0
                ? "text-on-surface-subtle"
                : "text-success"
            }`}
          >
            {station.availableSmall} trống
          </Text>
        </View>

        <View className="bg-surface-elevated rounded-md px-2.5 py-1.5 items-center flex-1 mr-1.5 border border-outline">
          <Text className="text-[10px] font-geist text-on-surface-subtle mb-0.5">
            Size M
          </Text>
          <Text
            className={`text-[12px] font-geist-semibold ${
              station.availableMedium === 0
                ? "text-on-surface-subtle"
                : "text-success"
            }`}
          >
            {station.availableMedium} trống
          </Text>
        </View>

        <View className="bg-surface-elevated rounded-md px-2.5 py-1.5 items-center flex-1 mr-1.5 border border-outline">
          <Text className="text-[10px] font-geist text-on-surface-subtle mb-0.5">
            Size L
          </Text>
          <Text
            className={`text-[12px] font-geist-semibold ${
              station.availableLarge === 0
                ? "text-on-surface-subtle"
                : "text-success"
            }`}
          >
            {station.availableLarge} trống
          </Text>
        </View>

        <View className="bg-success/15 rounded-md px-2.5 py-1.5 items-center">
          <Text className="text-[13px] font-hanken-extrabold text-success">
            {totalAvailable}
          </Text>
          <Text className="text-[9px] font-hanken text-success">Tổng chỗ</Text>
        </View>
      </View>

      {/* Nút xem sơ đồ 2D trạm tủ */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        className="flex-row items-center justify-center bg-surface-elevated rounded-lg py-2.5 border-[1.5px] border-primary"
      >
        <Ionicons
          name="grid-outline"
          size={16}
          color="#FFFFFF"
          className="mr-1.5"
        />
        <Text className="text-[12px] font-hanken-extrabold text-white tracking-[0.5px] ml-1.5">
          XEM SƠ ĐỒ 2D & GỬI HÀNG
        </Text>
      </TouchableOpacity>
    </View>
  );
};
