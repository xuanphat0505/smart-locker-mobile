import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { SHADOW } from "@/constants/theme";

interface ResidentHeroCardProps {
  shipment: ShipmentItem;
  onOpenLocker: (shipment: ShipmentItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm khẩn cấp phong cách Citibox với vỏ than chì và thẻ lấy đồ bên trong chuẩn quốc tế
export const ResidentHeroCard: React.FC<ResidentHeroCardProps> = ({
  shipment,
  onOpenLocker,
  className = "",
  style,
}) => {
  // Xử lý mở tủ khi chạm vào thẻ khẩn cấp kèm phản hồi xúc giác
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onOpenLocker(shipment);
  };

  const remainingHours = Math.max(
    1,
    Math.round(shipment.expiresInMinutes / 60),
  );

  return (
    <View
      className={`bg-[#18191E] rounded-[26px] p-3.5 mb-4 border border-[#272A30] ${className}`}
      style={[SHADOW.darkCard, style]}
    >
      {/* Thanh tiêu đề cảnh báo ở đầu thẻ đen */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        className="flex-row items-center justify-between px-1.5 pb-2.5"
      >
        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={14} color="#F87171" className="mr-1.5" />
          <Text className="text-[12px] font-hanken-bold text-white/90 ml-1.5">
            Hurry up, today is your last day.
          </Text>
        </View>
        <View className="w-6 h-6 rounded-full bg-white/10 items-center justify-center">
          <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

      {/* Thẻ trắng lồng bên trong chứa thông tin chi tiết bưu kiện */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={handlePress}
        className="bg-white rounded-[20px] p-3.5 flex-row items-center justify-between"
        style={SHADOW.card}
      >
        {/* Khối bên trái: Icon tủ đồ kim loại */}
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mr-3 border border-slate-200/80">
            <Ionicons name="file-tray-full" size={26} color="#334155" />
          </View>

          {/* Thông tin số ngăn và nhà vận chuyển */}
          <View className="flex-1">
            <Text className="text-[11px] font-geist-medium text-slate-400 mb-0.5">
              {remainingHours} hour{remainingHours > 1 ? "s" : ""} left
            </Text>
            <Text
              className="text-[16px] font-hanken-extrabold text-slate-900 leading-5"
              numberOfLines={1}
            >
              Pick up from Locker {shipment.lockerCode || "14"}
            </Text>
            <Text
              className="text-[12px] font-hanken text-slate-500 mt-1"
              numberOfLines={1}
            >
              Delivered by: {shipment.carrier || "Shopee Xpress"}
            </Text>
          </View>
        </View>

        {/* Nút hành động nhanh mở tủ trực tiếp */}
        <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center">
          <Ionicons name="arrow-forward" size={16} color="#2F69FE" />
        </View>
      </TouchableOpacity>
    </View>
  );
};
