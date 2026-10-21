import React from "react";
import { View, Text } from "react-native";

export interface LockerSlotProps {
  code: string;
  active: boolean;
  className?: string;
}

// Thành phần hiển thị ô ngăn tủ trong sơ đồ trực quan của trạm tủ
export const LockerSlot: React.FC<LockerSlotProps> = ({
  code,
  active,
  className = "",
}) => {
  return (
    <View
      className={`h-[52px] rounded-xl border items-center justify-center ${
        active
          ? "bg-slate-100 border-2 border-primary"
          : "bg-slate-50 border border-slate-200/80"
      } ${className}`}
    >
      <View className="flex-row items-center">
        <View
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            active ? "bg-primary" : "bg-slate-400"
          }`}
        />

        <Text
          className={`text-[11px] font-geist-bold ${
            active ? "text-primary" : "text-slate-600"
          }`}
        >
          #{code}
        </Text>
      </View>

      {active && (
        <Text className="text-[8px] font-geist-bold text-primary mt-0.5 tracking-wider">
          YOUR PARCEL
        </Text>
      )}
    </View>
  );
};
