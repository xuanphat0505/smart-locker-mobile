import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

export interface PickupNavBarProps {
  lockerCode: string;
  isUnlocked: boolean;
  isError: boolean;
  onBackPress: () => void;
}

// Thanh điều hướng trên cùng của màn hình nhận hàng với nút quay lại và trạng thái mở cửa
export const PickupNavBar: React.FC<PickupNavBarProps> = ({
  lockerCode,
  isUnlocked,
  isError,
  onBackPress,
}) => {
  return (
    <View className="flex-row justify-between items-center px-5 mb-4">
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onBackPress}
        className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
      >
        <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
      </TouchableOpacity>

      <View className="items-center">
        <Text className="text-[17px] font-hanken-extrabold text-slate-900">
          Locker #{lockerCode}
        </Text>

        <Text className="text-[11px] font-geist text-slate-500">
          {isUnlocked
            ? "Door unlocked"
            : isError
            ? "Unlock failed"
            : "Door locked"}
        </Text>
      </View>

      <View className="w-10" />
    </View>
  );
};
