import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { SHADOW } from "@/constants/theme";

interface SmartBoxBannerProps {
  onAccessLocker: () => void;
  className?: string;
  style?: ViewStyle;
}

// Banner quảng bá tính năng tủ đồ thông minh Citibox Smart Box với nền xanh cobalt rực rỡ
export const SmartBoxBanner: React.FC<SmartBoxBannerProps> = ({
  onAccessLocker,
  className = "",
  style,
}) => {
  // Xử lý sự kiện bấm nút mở trạm tủ thông minh
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onAccessLocker();
  };

  return (
    <View
      className={`bg-[#2563EB] rounded-[28px] p-4 mb-5 relative overflow-hidden ${className}`}
      style={[SHADOW.tactile, style]}
    >
      {/* Khối hình nền hoạ tiết tủ thông minh bên góc phải */}
      <View className="absolute -right-3 -bottom-4 w-36 h-40 bg-white/10 rounded-2xl rotate-12 flex-row p-2.5 gap-1.5 opacity-90 pointer-events-none">
        <View className="flex-1 bg-white/15 rounded-lg items-center justify-center border border-white/20">
          <Text className="text-[11px] font-geist-bold text-white/70">1</Text>
        </View>
        <View className="flex-1 bg-white/15 rounded-lg items-center justify-center border border-white/20">
          <Text className="text-[11px] font-geist-bold text-white/70">2</Text>
        </View>
        <View className="flex-1 bg-white/15 rounded-lg items-center justify-center border border-white/20">
          <Text className="text-[11px] font-geist-bold text-white/70">3</Text>
        </View>
      </View>

      {/* Nội dung chính bên trái banner */}
      <View className="max-w-[70%] z-10">
        <Text className="text-[11px] font-hanken-bold text-blue-100 uppercase tracking-wider">
          Your Smart Box
        </Text>
        <Text className="text-[20px] font-hanken-extrabold text-white leading-6 mt-1 mb-2.5">
          Get Your Parcels{"\n"}With Ease
        </Text>

        {/* Nhãn an toàn bảo mật */}
        <View className="flex-row items-center bg-black/20 px-2.5 py-1 rounded-full self-start mb-3 border border-white/15">
          <Ionicons name="lock-closed" size={11} color="#93C5FD" className="mr-1" />
          <Text className="text-[10px] font-geist-semibold text-blue-100 ml-1">
            Secure & easy access | citibox
          </Text>
        </View>

        {/* Nút hành động truy cập trạm tủ */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handlePress}
          className="bg-white px-4 py-2 rounded-full self-start shadow-sm"
        >
          <Text className="text-[11px] font-hanken-extrabold text-blue-600 tracking-wider">
            ACCESS YOUR LOCKER
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
