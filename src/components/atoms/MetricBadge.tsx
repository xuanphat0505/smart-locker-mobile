import React from "react";
import { View, Text, ViewStyle } from "react-native";

interface MetricBadgeProps {
  count: number | string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "muted" | "success";
  className?: string;
  style?: ViewStyle;
}

// Huy hiệu số lượng hiển thị chỉ số bưu phẩm nổi bật
export const MetricBadge: React.FC<MetricBadgeProps> = ({
  count,
  size = "md",
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-[22px] h-[22px] rounded-full text-[11px]",
    md: "w-8 h-8 rounded-full text-[14px]",
    lg: "w-11 h-11 rounded-full text-[20px]",
  }[size];

  return (
    <View className={className}>
      <Text
        className={`text-primary font-hanken-bold text-center ${sizeClasses
          .split(" ")
          .slice(3)
          .join(" ")}`}
      >
        {count}
      </Text>
    </View>
  );
};
