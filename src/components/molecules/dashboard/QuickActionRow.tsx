import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "@/constants/theme";

interface QuickActionRowProps {
  onScanPress: () => void;
  onKeypadPress: () => void;
  className?: string;
  style?: ViewStyle;
}

// Hàng phím tắt hành động nhanh cho phép cư dân quét mã QR hoặc nhập mã PIN tại trạm tủ
export const QuickActionRow: React.FC<QuickActionRowProps> = ({
  onScanPress,
  onKeypadPress,
  className = "",
  style,
}) => {
  // Xử lý mở máy quét camera kèm rung xúc giác nhẹ
  const handleScanPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onScanPress();
  };

  // Xử lý mở bàn phím nhập mã PIN kèm rung xúc giác nhẹ
  const handleKeypadPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onKeypadPress();
  };

  return (
    <View className={`flex-row gap-3 mb-5 ${className}`} style={style}>
      {/* Phím 1: Quét mã QR trạm tủ */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleScanPress}
        className="flex-1 bg-white p-3.5 rounded-[22px] border border-slate-100/90 flex-row items-center"
        style={SHADOW.card}
      >
        <View className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 items-center justify-center mr-3">
          <Ionicons name="qr-code-outline" size={20} color={COLORS.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[13px] font-hanken-extrabold text-slate-900 leading-4">
            Scan QR
          </Text>
          <Text className="text-[10px] font-hanken text-slate-400 mt-0.5" numberOfLines={1}>
            At station
          </Text>
        </View>
      </TouchableOpacity>

      {/* Phím 2: Nhập mã PIN mở tủ */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleKeypadPress}
        className="flex-1 bg-white p-3.5 rounded-[22px] border border-slate-100/90 flex-row items-center"
        style={SHADOW.card}
      >
        <View className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/60 items-center justify-center mr-3">
          <Ionicons name="keypad-outline" size={20} color="#334155" />
        </View>
        <View className="flex-1">
          <Text className="text-[13px] font-hanken-extrabold text-slate-900 leading-4">
            Enter PIN
          </Text>
          <Text className="text-[10px] font-hanken text-slate-400 mt-0.5" numberOfLines={1}>
            6-digit code
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
