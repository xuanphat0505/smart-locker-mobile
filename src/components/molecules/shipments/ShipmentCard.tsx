import React from "react";
import { TouchableOpacity, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { StatusChip } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

interface ShipmentCardProps {
  item: ShipmentItem;
  onPress: (item: ShipmentItem) => void;
  onQuickAction?: (item: ShipmentItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm Dark Theme cao cấp hiển thị thông tin gói hàng và vị trí ngăn tủ
export const ShipmentCard: React.FC<ShipmentCardProps> = ({
  item,
  onPress,
  onQuickAction,
  className = "",
  style,
}) => {
  const canUnlock = item.status === "ready" || item.status === "overdue";

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPress(item);
  };

  const handleQuickAction = (e: any) => {
    e.stopPropagation?.();
    if (onQuickAction) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
      onQuickAction(item);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      className={`bg-surface rounded-lg p-4 mb-3 border border-outline ${className}`}
      style={[SHADOW.card, style]}
    >
      {/* Hàng tiêu đề: Icon loại hàng, Tên hàng và Trạng thái */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-md bg-surface-elevated justify-center items-center mr-3 border border-outline">
          <Ionicons name="cube" size={20} color={COLORS.onSurface} />
        </View>
        <View className="flex-1 mr-2">
          <Text
            className="text-[15px] font-hanken-bold text-white mb-0.5"
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant">
            {item.trackingCode}
          </Text>
        </View>
        <StatusChip status={item.status} size="sm" />
      </View>

      {/* Đường phân cách mờ */}
      <View className="h-[1px] bg-outline-variant my-3" />

      {/* Thông tin vị trí trạm tủ và thời gian */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center flex-1 mr-2">
          <Ionicons
            name="location-outline"
            size={14}
            color={COLORS.onSurfaceVariant}
          />
          <Text
            className="text-[12px] font-hanken text-on-surface-variant ml-1.5"
            numberOfLines={1}
          >
            {item.buildingName} • Ngăn #{item.lockerCode} ({item.lockerSize})
          </Text>
        </View>

        {canUnlock && onQuickAction ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleQuickAction}
            className="flex-row items-center bg-primary px-3 py-1.5 rounded-full"
          >
            <Ionicons
              name="key-outline"
              size={13}
              color="#FFFFFF"
              className="mr-1"
            />
            <Text className="text-[12px] font-hanken-bold text-white ml-1">
              Mở tủ
            </Text>
          </TouchableOpacity>
        ) : (
          <View className="flex-row items-center">
            <Text className="text-[11px] font-geist text-on-surface-subtle mr-1">
              {item.createdAt}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={COLORS.onSurfaceSubtle}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
