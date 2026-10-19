import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { SHADOW } from "@/constants/theme";

// Ảnh nền 2200x1000: tủ nằm ở bên phải, nửa trái để trống dành cho chữ
const BANNER_IMAGE = require("../../../../assets/images/smart-locker-banner.png");

interface SmartBoxBannerProps {
  className?: string;
  style?: ViewStyle;
}

// Banner giới thiệu tủ đồ thông minh với ảnh nền đen trắng, chỉ gồm chữ nằm bên trái ảnh và không có thành phần bấm
export const SmartBoxBanner: React.FC<SmartBoxBannerProps> = ({
  className = "",
  style,
}) => {
  return (
    <View
      className={`bg-neutral-950 rounded-[28px] mb-5 overflow-hidden min-h-[172px] justify-center ${className}`}
      style={[SHADOW.darkCard, style]}
    >
      {/* Ảnh nền phủ kín, giữ phía bên phải để chiếc tủ không bị cắt khi banner hẹp */}
      <Image
        source={BANNER_IMAGE}
        contentFit="cover"
        contentPosition="right"
        accessible={false}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      {/* Nội dung chính bên trái banner */}
      <View className="max-w-[62%] p-5">
        <Text className="text-[12px] font-hanken-bold text-white/60">
          Your Smart Box
        </Text>
        <Text className="text-[21px] font-hanken-extrabold text-white leading-[26px] mt-1 mb-3">
          Get your parcels{"\n"}with ease
        </Text>

        {/* Nhãn an toàn bảo mật */}
        <View className="flex-row items-center self-start mb-2">
          <Ionicons name="lock-closed" size={11} color="#FFFFFF99" />
          <Text className="text-[11px] font-geist-semibold text-white/70 ml-1.5">
            Secure access with Smart Locker
          </Text>
        </View>

      </View>
    </View>
  );
};
