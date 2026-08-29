import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SHADOW } from "@/constants/theme";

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
  variant = "primary",
  className = "",
  style,
}) => {
  const isPrimary = variant === "primary";
  const isSuccess = variant === "success";

  const sizeClasses = {
    sm: "w-[22px] h-[22px] rounded-full text-[11px]",
    md: "w-8 h-8 rounded-full text-[14px]",
    lg: "w-11 h-11 rounded-full text-[20px]",
  }[size];

  const gradientColors: [string, string] = isPrimary
    ? ["#FF6B00", "#FF8533"]
    : isSuccess
      ? ["#10B981", "#34D399"]
      : ["#2A2E39", "#1F222B"];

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
