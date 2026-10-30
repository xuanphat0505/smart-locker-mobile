import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";
import { getShipmentUrgencyDisplay } from "@/utils/shipmentStatus";
import { usePricingPolicy } from "@/hooks/usePayment";

interface ResidentHeroCardProps {
  shipment: ShipmentItem;
  onOpenLocker: (shipment: ShipmentItem) => void;
  isVip?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm tiêu điểm trang chủ hiển thị trạng thái lưu kho và cước phí theo từng gói
export const ResidentHeroCard: React.FC<ResidentHeroCardProps> = ({
  shipment,
  onOpenLocker,
  isVip = false,
  className = "",
  style,
}) => {
  const pricing = usePricingPolicy();

  // Xử lý mở tủ khi chạm vào thẻ kèm phản hồi xúc giác
  const handlePress = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);
    onOpenLocker(shipment);
  };

  const urgency = getShipmentUrgencyDisplay(shipment, isVip, pricing);
  const boxTitle = `Box #${shipment.boxNumber || shipment.lockerCode || "01"}`;
  const carrierTitle = shipment.carrier || "Shopee Xpress";

  return (
    <View
      className={`bg-[#18191E] rounded-[26px] p-3.5 mb-4 border border-[#272A30] ${className}`}
      style={[SHADOW.darkCard, style]}
    >
      {/* Thanh tiêu đề trạng thái và huy hiệu gói cước ở đầu thẻ đen */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        className="flex-row items-center justify-between px-1 pb-2.5"
      >
        <View className="flex-row items-center flex-1 mr-2">
          <Ionicons
            name={urgency.iconName}
            size={14}
            color={urgency.themeColor}
            style={{ marginRight: 6 }}
          />
          <Text
            className="text-[12px] font-hanken-bold text-white/90"
            numberOfLines={1}
          >
            {urgency.bannerTitle}
          </Text>
        </View>

        {/* Huy hiệu gói cước và mức phí */}
        <View
          className={`px-2 py-0.5 rounded-full ${urgency.badgeBg} border border-white/10`}
        >
          <Text
            className={`text-[10px] font-geist-bold ${urgency.badgeTextColor}`}
          >
            {urgency.badgeText}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Thẻ trắng lồng bên trong chứa thông tin chi tiết bưu kiện chuẩn Hallmark */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={handlePress}
        className="bg-white rounded-[20px] p-3.5 flex-row items-center justify-between"
        style={SHADOW.card}
      >
        {/* Khối bên trái: Icon tủ đồ kim loại */}
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-13 h-13 rounded-2xl bg-slate-100 items-center justify-center mr-3 border border-slate-200/80">
            <Ionicons name="file-tray-full" size={24} color="#334155" />
          </View>

          {/* Thông tin số ngăn và hạn lưu kho súc tích */}
          <View className="flex-1 justify-center">
            <Text
              className="text-[16px] font-hanken-extrabold text-slate-900 leading-5 mb-1"
              numberOfLines={1}
            >
              {boxTitle} · {carrierTitle}
            </Text>
            <Text
              className="text-[12px] font-geist text-slate-500"
              numberOfLines={1}
            >
              {urgency.timeSubtitle}
            </Text>
          </View>
        </View>

        {/* Nút hành động nhanh mở tủ trực tiếp */}
        <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center">
          <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
        </View>
      </TouchableOpacity>
    </View>
  );
};
