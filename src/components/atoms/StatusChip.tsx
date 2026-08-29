import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { STATUS_COLORS, PackageStatus } from "@/constants/theme";

interface StatusChipProps {
  status: PackageStatus;
  size?: "sm" | "md";
  className?: string;
  style?: ViewStyle;
}

// Nhãn trạng thái gói hàng dạng viên thuốc bo tròn phát sáng
export const StatusChip: React.FC<StatusChipProps> = ({
  status,
  size = "md",
  className = "",
  style,
}) => {
  const config = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const isSmall = size === "sm";

  return (
    <View
      className={`flex-row items-center rounded-full self-start ${
        isSmall ? "px-2 py-[3px]" : "px-3 py-1.5"
      } ${className}`}
      style={[{ backgroundColor: config.bg }, style]}
    >
      <View
        className="w-1.5 h-1.5 rounded-full mr-1.5"
        style={{ backgroundColor: config.dot }}
      />
      <Text
        className={`font-geist-semibold tracking-[0.5px] ${
          isSmall ? "text-[10px]" : "text-[11px]"
        }`}
        style={{ color: config.text }}
      >
        {config.label}
      </Text>
    </View>
  );
};
