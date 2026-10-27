import React from "react";
import { TouchableOpacity, View, ViewStyle } from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { SHADOW } from "@/constants/theme";

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  size?: "sm" | "md" | "lg";
  variant?: "surface" | "primary" | "ghost" | "outline";
  badge?: number | string;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Nút bấm biểu tượng hình tròn trên nền tối hỗ trợ huy hiệu thông báo
export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onPress,
  size = "md",
  variant = "surface",
  disabled = false,
  className = "",
  style,
}) => {
  const handlePress = () => {
    if (disabled) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isPrimary = variant === "primary";

  const sizeClasses = {
    sm: "w-9 h-9 rounded-full",
    md: "w-11 h-11 rounded-full",
    lg: "w-13.5 h-13.5 rounded-full",
  }[size];

  const variantClasses = {
    surface: "bg-surface-elevated border border-outline",
    primary: "bg-primary",
    outline: "bg-transparent border-[1.5px] border-outline",
    ghost: "bg-transparent",
  }[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled}
      className={`justify-center items-center overflow-hidden ${sizeClasses} ${variantClasses} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      style={[isPrimary && SHADOW.glowOrange, style]}
    >
      <View className="justify-center items-center">{icon}</View>
    </TouchableOpacity>
  );
};
