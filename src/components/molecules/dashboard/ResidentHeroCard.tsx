import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { SHADOW } from "@/constants/theme";

interface ResidentHeroCardProps {
  shipment: ShipmentItem;
  onOpenLocker: (shipment: ShipmentItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ Hero rực rỡ trên Dashboard thông báo bưu phẩm đã sẵn sàng nhận tại tủ đồ
export const ResidentHeroCard: React.FC<ResidentHeroCardProps> = ({
  shipment,
  onOpenLocker,
  className = "",
  style,
}) => {
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
    onOpenLocker(shipment);
  };

  return (
    <View
      className={`rounded-xl overflow-hidden mb-5 ${className}`}
      style={[SHADOW.glowOrange, style]}
    >
      <LinearGradient
        colors={["#FF6B00", "#FF8533"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-5 rounded-xl"
      >
        {/* Hàng trên: Badge thông báo và Icon quà tặng */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center bg-black/25 px-2.5 py-1 rounded-full">
            <View className="w-1.5 h-1.5 rounded-full bg-white mr-1.5" />
            <Text className="text-[10px] font-geist-semibold text-white tracking-[0.5px]">
              SẴN SÀNG NHẬN HÀNG
            </Text>
          </View>
          <View className="w-9 h-9 rounded-full bg-white/20 justify-center items-center">
            <Ionicons name="gift-outline" size={20} color="#FFFFFF" />
          </View>
        </View>

        {/* Tiêu đề chính */}
        <Text className="text-[22px] font-hanken-extrabold text-white mb-1">
          Gói hàng đã đến trạm tủ!
        </Text>
        <Text
          className="text-[14px] font-hanken text-white/90 mb-4"
          numberOfLines={1}
        >
          {shipment.title}
        </Text>

        {/* Khung vị trí ngăn tủ & mã vận đơn */}
        <View className="flex-row bg-black/20 rounded-md p-3 mb-4 items-center">
          <View className="flex-row items-center flex-1">
            <Ionicons name="file-tray-full-outline" size={16} color="#FFFFFF" />
            <Text className="text-[12px] font-hanken text-white/80 ml-1.5 mr-1">
              Vị trí:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-white">
              Ngăn #{shipment.lockerCode} ({shipment.lockerSize})
            </Text>
          </View>

          <View className="w-[1px] h-4 bg-white/25 mx-2" />

          <View className="flex-row items-center flex-1">
            <Ionicons name="time-outline" size={16} color="#FFFFFF" />
            <Text className="text-[12px] font-hanken text-white/80 ml-1.5 mr-1">
              Hạn lấy:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-white">
              Còn 23 giờ
            </Text>
          </View>
        </View>

        {/* Nút hành động Mở Khóa Tủ Ngay */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handlePress}
          className="flex-row items-center justify-center bg-white rounded-lg py-3.5 shadow-md shadow-black/20"
        >
          <Ionicons name="key" size={18} color="#FF6B00" className="mr-1.5" />
          <Text className="text-[14px] font-hanken-extrabold text-primary tracking-[0.5px] ml-1.5">
            MỞ KHÓA TỦ NGAY
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};
