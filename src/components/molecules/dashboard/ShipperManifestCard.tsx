import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipperManifestItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

interface ShipperManifestCardProps {
  item: ShipperManifestItem;
  onDropToLocker: (item: ShipperManifestItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ kiện hàng trong chuyến phát tác nghiệp của Shipper trên Dashboard
export const ShipperManifestCard: React.FC<ShipperManifestCardProps> = ({
  item,
  onDropToLocker,
  className = "",
  style,
}) => {
  const isDropped = item.status === "DROPPED";

  const handlePress = () => {
    if (isDropped) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onDropToLocker(item);
  };

  return (
    <View
      className={`bg-surface rounded-xl p-4 border border-outline mb-3 ${className}`}
      style={[SHADOW.card, style]}
    >
      {/* Hàng đỉnh: Icon vận đơn, Mã đơn và Badge trạng thái */}
      <View className="flex-row justify-between items-center mb-2.5">
        <View className="flex-row items-center">
          <Ionicons name="barcode-outline" size={18} color={COLORS.primary} />
          <Text className="text-[13px] font-geist-semibold text-white ml-1.5">
            {item.trackingCode}
          </Text>
        </View>

        <View
          className={`flex-row items-center px-2 py-0.5 rounded-full ${
            isDropped ? "bg-success/15" : "bg-primary/15"
          }`}
        >
          <View
            className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
              isDropped ? "bg-success" : "bg-primary"
            }`}
          />
          <Text
            className={`text-[10px] font-geist-semibold tracking-[0.5px] ${
              isDropped ? "text-success" : "text-primary"
            }`}
          >
            {isDropped ? "ĐÃ VÀO TỦ" : "CHỜ GỬI TỦ"}
          </Text>
        </View>
      </View>

      {/* Thông tin người nhận và căn hộ */}
      <View className="flex-row items-center mb-1.5">
        <View className="w-8 h-8 rounded-full bg-surface-elevated justify-center items-center mr-2.5">
          <Ionicons name="person" size={16} color={COLORS.onSurfaceVariant} />
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-hanken-bold text-white mb-0.5">
            {item.receiverName}
          </Text>
          <Text className="text-[12px] font-hanken text-on-surface-variant">
            {item.apartment} • SĐT: {item.receiverPhone}
          </Text>
        </View>
      </View>

      <View className="h-[1px] bg-outline-variant my-2.5" />

      {/* Gợi ý kích thước ngăn tủ và nút hành động */}
      <View className="flex-row justify-between items-center">
        <View className="flex-1">
          <View className="bg-surface-elevated px-1.5 py-0.5 rounded-sm self-start mb-0.5">
            <Text className="text-[11px] font-geist-semibold text-primary">
              Gợi ý: Cỡ {item.suggestedSize}
            </Text>
          </View>
          <Text className="text-[11px] font-hanken text-on-surface-subtle">
            {item.weight} • {item.carrier}
          </Text>
        </View>

        {!isDropped ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handlePress}
            className="flex-row items-center bg-primary px-3.5 py-2 rounded-lg"
          >
            <Ionicons
              name="lock-open"
              size={14}
              color="#FFFFFF"
              className="mr-1"
            />
            <Text className="text-[12px] font-hanken-extrabold text-white tracking-[0.5px] ml-1">
              GỬI TỦ
            </Text>
          </TouchableOpacity>
        ) : (
          <View className="flex-row items-center">
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={COLORS.success}
            />
            <Text className="text-[12px] font-geist-semibold text-success ml-1">
              Xong
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};
