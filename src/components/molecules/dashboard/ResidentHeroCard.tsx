import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

interface ResidentHeroCardProps {
  shipment: ShipmentItem;
  onOpenLocker: (shipment: ShipmentItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm ưu tiên chuẩn 100% theo bản thiết kế mẫu của người dùng
export const ResidentHeroCard: React.FC<ResidentHeroCardProps> = ({
  shipment,
  onOpenLocker,
  className = "",
  style,
}) => {
  // Xử lý mở tủ khi bấm nút nhận hàng nhanh kèm phản hồi xúc giác
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
    onOpenLocker(shipment);
  };

  const remainingHours = Math.max(
    1,
    Math.round(shipment.expiresInMinutes / 60),
  );

  return (
    <View
      className={`bg-surface-elevated rounded-2xl border border-outline border-t-primary/50 overflow-hidden mb-5 ${className}`}
      style={[SHADOW.card, style]}
    >
      <View className="p-4">
        {/* Hàng trên: Nhãn chờ bạn tại tủ & Thời hạn lưu còn lại */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center bg-primary/12 px-2.5 py-1 rounded-md">
            <View className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
            <Text className="text-[10px] font-geist-semibold text-primary tracking-[0.5px]">
              CHỜ BẠN TẠI TỦ
            </Text>
          </View>

          <View className="flex-row items-center">
            <Ionicons name="time-outline" size={12} color={COLORS.warning} />
            <Text className="text-[11px] font-geist text-warning ml-1">
              Còn {remainingHours}h
            </Text>
          </View>
        </View>

        {/* Khối thông tin đơn hàng & Số ngăn tủ */}
        <View className="flex-row justify-between items-start mb-3.5">
          <View className="flex-1 mr-3">
            <Text
              className="text-[16px] font-hanken-extrabold text-on-surface mb-0.5"
              numberOfLines={1}
            >
              {shipment.title}
            </Text>
            <Text className="text-[12px] font-geist text-on-surface-variant mb-1.5">
              Mã vận đơn: {shipment.trackingCode}
            </Text>

            <View className="flex-row items-center">
              <Ionicons
                name="business-outline"
                size={12}
                color={COLORS.onSurfaceSubtle}
              />
              <Text
                className="text-[11px] font-hanken text-on-surface-variant ml-1 flex-1"
                numberOfLines={1}
              >
                {shipment.buildingName} ({shipment.tower})
              </Text>
            </View>
          </View>

          {/* Hộp số ngăn tủ */}
          <View className="bg-surface px-3.5 py-2 rounded-xl border border-outline items-center justify-center min-w-[72px]">
            <Text className="text-[9px] font-hanken text-on-surface-subtle uppercase">
              Ngăn
            </Text>
            <Text className="text-[20px] font-geist-bold text-on-surface my-0.5">
              #{shipment.lockerCode}
            </Text>
            <View className="bg-primary px-1.5 py-0.5 rounded">
              <Text className="text-[9px] font-geist-bold text-white uppercase">
                Cỡ {shipment.lockerSize}
              </Text>
            </View>
          </View>
        </View>

        {/* Khối hiển thị mã mở tủ OTP */}
        <View className="bg-surface rounded-xl p-3 mb-3.5 border border-outline/60 flex-row justify-between items-center">
          <View>
            <Text className="text-[9px] font-geist text-on-surface-subtle uppercase tracking-[0.5px] mb-0.5">
              MÃ MỞ TỦ NHANH (OTP)
            </Text>
            <Text className="text-[22px] font-geist-bold text-primary tracking-[8px]">
              {shipment.otpCode || "788011"}
            </Text>
          </View>

          <View className="w-8 h-8 rounded-lg bg-surface-elevated justify-center items-center border border-outline">
            <Ionicons name="keypad-outline" size={15} color={COLORS.onSurfaceVariant} />
          </View>
        </View>

        {/* Nút mở khóa tủ trực tiếp */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handlePress}
          className="flex-row items-center justify-center bg-primary py-3.5 rounded-xl border border-[#FF8A1F]/30"
          style={SHADOW.tactile}
        >
          <Ionicons name="lock-open" size={16} color="#FFFFFF" className="mr-2" />
          <Text className="text-[13px] font-hanken-bold text-white tracking-[0.5px] ml-1">
            MỞ KHÓA TỦ TRỰC TIẾP
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
