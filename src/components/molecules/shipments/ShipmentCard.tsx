import React from "react";
import { TouchableOpacity, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";
import { formatRelativeTime } from "@/utils/format";

interface ShipmentCardProps {
  item: ShipmentItem;
  onPress: (item: ShipmentItem) => void;
  onQuickAction?: (item: ShipmentItem) => void;
  variant?: "card" | "ledger";
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm thiết kế phân cấp trực quan: hỗ trợ cả dạng thẻ nổi (card) và dạng sổ cái phẳng (ledger)
export const ShipmentCard: React.FC<ShipmentCardProps> = ({
  item,
  onPress,
  onQuickAction,
  variant = "card",
  className = "",
  style,
}) => {
  const isReady = item.status === "ready";
  const isOverdue = item.status === "overdue";
  const isDelivered = item.status === "delivered";
  const canUnlock = isReady || isOverdue;
  const isLedger = variant === "ledger";

  // Xử lý xem chi tiết bưu phẩm
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPress(item);
  };

  // Xử lý mở tủ nhanh ngay trên thẻ
  const handleQuickAction = (e: any) => {
    e?.stopPropagation?.();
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
      className={
        isLedger
          ? `py-3.5 border-b border-outline-variant/60 ${className}`
          : `rounded-2xl p-3.5 mb-3 bg-surface-elevated border border-outline ${className}`
      }
      style={isLedger ? style : [SHADOW.card, style]}
    >
      {/* Khối chính: Icon bưu kiện, Tên, Mã vận đơn, Trạng thái và Ô số ngăn */}
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center flex-1 mr-2">
          {/* Icon bưu phẩm */}
          <View
            className={`w-9 h-9 rounded-xl justify-center items-center mr-3 border ${
              isReady
                ? "bg-primary/12 border-primary/30"
                : "bg-surface border-outline"
            }`}
          >
            <Ionicons
              name={isDelivered ? "checkmark-circle" : "cube"}
              size={18}
              color={isReady ? COLORS.primary : isDelivered ? COLORS.success : COLORS.onSurfaceVariant}
            />
          </View>

          {/* Tiêu đề & Trạng thái */}
          <View className="flex-1">
            <Text
              className="text-[14px] font-hanken-extrabold text-white mb-0.5"
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text className="text-[11px] font-geist text-on-surface-variant mb-1">
              {item.trackingCode}
            </Text>
            <View className="flex-row items-center">
              <View
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isReady ? "bg-primary" : isDelivered ? "bg-success" : "bg-warning"
                }`}
              />
              <Text
                className={`text-[10px] font-geist-bold uppercase tracking-[0.4px] ${
                  isReady ? "text-primary" : isDelivered ? "text-success" : "text-warning"
                }`}
              >
                {isReady ? "CHỜ NHẬN TẠI TỦ" : isDelivered ? "ĐÃ NHẬN" : "QUÁ HẠN LƯU TỦ"}
              </Text>
            </View>
          </View>
        </View>

        {/* Khối số ngăn tủ có thể bấm để mở nhanh */}
        <TouchableOpacity
          disabled={!canUnlock || !onQuickAction}
          onPress={handleQuickAction}
          className="px-2.5 py-1.5 items-center justify-center min-w-[64px]"
        >
          <Text className="text-[8px] font-hanken text-on-surface-subtle uppercase">
            Ngăn
          </Text>
          <Text className="text-[16px] font-geist-bold text-white my-0.5">
            #{item.lockerCode}
          </Text>
          <View className={`px-1.5 py-0.2 bg-primary`}>
            <Text className={`text-[8px] font-geist-bold uppercase text-white`}>
              Cỡ {item.lockerSize}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Đường phân cách hairline nhẹ */}
      <View className="h-[1px] bg-outline/60 my-1 mb-2" />

      {/* Hàng dưới: Vị trí trạm & Hạn lấy / Thời gian nhận */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center flex-1 min-w-0 mr-2">
          <Ionicons
            name="business-outline"
            size={12}
            color={COLORS.onSurfaceSubtle}
          />
          <Text
            className="text-[11px] font-hanken text-on-surface-variant ml-1 flex-1"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.buildingName}
          </Text>
        </View>

        <View className="flex-row items-center shrink-0">
          <Ionicons
            name={isReady ? "hourglass-outline" : "time-outline"}
            size={11}
            color={isReady ? COLORS.warning : COLORS.onSurfaceSubtle}
            style={{ marginRight: 3 }}
          />
          <Text
            className={`text-[11px] font-geist ${
              isReady ? "text-warning font-geist-medium" : "text-on-surface-subtle"
            }`}
          >
            {isReady
              ? `Còn ${Math.max(1, Math.round(item.expiresInMinutes / 60))}h`
              : formatRelativeTime(item.pickedUpAt || item.createdAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
