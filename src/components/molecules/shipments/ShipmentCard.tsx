import React from "react";
import { TouchableOpacity, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import {
  isShipmentReady,
  isShipmentOverdue,
  isShipmentDelivered,
} from "@/hooks/useShipments";
import { COLORS, SHADOW } from "@/constants/theme";
import { formatRelativeTime } from "@/utils/format";
import { getShipmentUrgencyDisplay } from "@/utils/shipmentStatus.util";
import { usePricingPolicy } from "@/hooks/usePayment";

export type ShipmentCardVariant = "pickup" | "card" | "ledger";

interface ShipmentCardProps {
  item: ShipmentItem;
  onPress: (item: ShipmentItem) => void;
  onQuickAction?: (item: ShipmentItem) => void;
  variant?: ShipmentCardVariant;
  isVip?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm đa biến thể hỗ trợ chế độ lấy hàng nhanh chuẩn Citibox và thẻ chi tiết tra cứu quốc tế
const ShipmentCardBase: React.FC<ShipmentCardProps> = ({
  item,
  onPress,
  onQuickAction,
  variant = "card",
  isVip = false,
  className = "",
  style,
}) => {
  const isReady = isShipmentReady(item);
  const isOverdue = isShipmentOverdue(item);
  const isDelivered = isShipmentDelivered(item);
  const canUnlock = isReady || isOverdue;
  const pricing = usePricingPolicy();

  // Xử lý xem chi tiết bưu phẩm kèm phản hồi rung xúc giác
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPress(item);
  };

  // Xử lý thao tác mở tủ nhanh ngay trên thẻ
  const handleQuickAction = (e: any) => {
    e?.stopPropagation?.();
    if (onQuickAction) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
      onQuickAction(item);
    }
  };

  const remainingHours = Math.max(
    1,
    Math.round((item.expiresInMinutes || 0) / 60),
  );

  // Giao diện biến thể lấy hàng nhanh chuẩn phong cách Citibox ở trang chủ
  if (variant === "pickup") {
    const urgency = getShipmentUrgencyDisplay(item, isVip, pricing);
    const boxTitle = `Box #${item.boxNumber || item.lockerCode || "02"}`;
    const carrierTitle = item.carrier || "Shopee Xpress";

    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePress}
        className={`bg-white rounded-[22px] p-3.5 mb-3 border border-slate-100 flex-row items-center justify-between ${className}`}
        style={[SHADOW.card, style]}
      >
        {/* Khối thông tin ngăn tủ và nhà vận chuyển */}
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-12 h-12 rounded-2xl bg-slate-100 items-center justify-center mr-3.5 border border-slate-200/60">
            <Ionicons name="cube-outline" size={24} color="#334155" />
          </View>

          <View className="flex-1 justify-center">
            <View className="flex-row items-center justify-between mb-0.5">
              <Text
                className="text-[15px] font-hanken-extrabold text-slate-900 leading-5 flex-1 mr-2"
                numberOfLines={1}
              >
                {boxTitle} · {carrierTitle}
              </Text>
              <Text
                className={`text-[10px] font-geist-bold ${
                  urgency.isOverdue
                    ? "text-amber-600"
                    : isVip
                      ? "text-emerald-600"
                      : "text-slate-500"
                }`}
              >
                {urgency.badgeText}
              </Text>
            </View>
            <Text
              className="text-[12px] font-geist text-slate-400"
              numberOfLines={1}
            >
              {urgency.timeSubtitle}
            </Text>
          </View>
        </View>

        {/* Nút mũi tên chuyển hướng mở tủ */}
        <View className="w-9 h-9 rounded-full bg-slate-100/90 items-center justify-center">
          <Ionicons name="arrow-forward" size={15} color="#475569" />
        </View>
      </TouchableOpacity>
    );
  }

  const isLedger = variant === "ledger";

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      className={
        isLedger
          ? `py-3.5 border-b border-slate-100 ${className}`
          : `rounded-[24px] p-4 mb-3.5 bg-white border border-slate-100/90 ${className}`
      }
      style={isLedger ? style : [SHADOW.card, style]}
    >
      {/* Khối chính gồm icon đồng bộ, tiêu đề ngăn tủ, mã vận đơn và nhãn kích cỡ */}
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-row items-center flex-1 mr-2">
          {/* Icon bưu phẩm phân biệt trạng thái theo tone Citibox */}
          <View
            className={`w-12 h-12 rounded-2xl justify-center items-center mr-3 border ${
              isReady
                ? "bg-slate-100 border-slate-200"
                : isDelivered
                  ? "bg-emerald-50 border-emerald-100"
                  : "bg-amber-50 border-amber-100"
            }`}
          >
            <Ionicons
              name={isDelivered ? "checkmark-circle" : "cube-outline"}
              size={22}
              color={isReady ? COLORS.primary : isDelivered ? COLORS.success : COLORS.warning}
            />
          </View>

          {/* Tiêu đề ngăn tủ, nhà vận chuyển và mã vận đơn */}
          <View className="flex-1">
            <Text
              className="text-[15px] font-hanken-extrabold text-slate-900 leading-5 mb-0.5"
              numberOfLines={1}
            >
              Locker #{item.lockerCode || "01"} · {item.carrier || item.title}
            </Text>
            <Text className="text-[12px] font-geist text-slate-400 mb-1">
              Tracking ID: {item.trackingCode}
            </Text>

            {/* Nhãn trạng thái hiển thị bằng tiếng Anh */}
            <View className="flex-row items-center">
              <View
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isReady ? "bg-primary" : isDelivered ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <Text
                className={`text-[10px] font-geist-bold uppercase tracking-[0.5px] ${
                  isReady ? "text-primary" : isDelivered ? "text-emerald-600" : "text-amber-600"
                }`}
              >
                {isReady ? "READY FOR PICKUP" : isDelivered ? "PICKED UP" : "OVERDUE"}
              </Text>
            </View>
          </View>
        </View>

        {/* Nhãn kích cỡ ngăn tủ dạng pill mềm mại đồng bộ Citibox */}
        <TouchableOpacity
          disabled={!canUnlock || !onQuickAction}
          onPress={handleQuickAction}
          className="bg-slate-100/80 px-2.5 py-1 rounded-full border border-slate-200/50 items-center justify-center self-start mt-0.5"
        >
          <Text className="text-[10px] font-geist-bold uppercase text-slate-600 tracking-wider">
            Size {item.lockerSize}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Đường phân cách hairline nhẹ */}
      <View className="h-[1px] bg-slate-100/90 mb-2.5" />

      {/* Thông tin vị trí trạm tủ và thời gian giao nhận */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center flex-1 min-w-0 mr-2">
          <Ionicons
            name="business-outline"
            size={13}
            color="#64748B"
          />
          <Text
            className="text-[11px] font-hanken text-slate-500 ml-1.5 flex-1"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.buildingName}
          </Text>
        </View>

        <View className="flex-row items-center shrink-0">
          <Ionicons
            name={isReady ? "hourglass-outline" : "time-outline"}
            size={12}
            color={isReady ? COLORS.warning : "#94A3B8"}
            style={{ marginRight: 3 }}
          />
          <Text
            className={`text-[11px] font-geist ${
              isReady ? "text-amber-600 font-geist-medium" : "text-slate-400"
            }`}
          >
            {isReady
              ? `${remainingHours}h left`
              : formatRelativeTime(item.pickedUpAt || item.createdAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Bọc memo để danh sách dài không dựng lại những thẻ có dữ liệu và hàm xử lý không đổi
export const ShipmentCard = React.memo(ShipmentCardBase);
