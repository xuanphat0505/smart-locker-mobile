import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { SHADOW } from "@/constants/theme";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export interface OptionCardProps {
  onPress?: () => void;
  activeOpacity?: number;
  padded?: boolean;
  className?: string;
  children: React.ReactNode;
}

// Thẻ tùy chọn chuẩn của màn hồ sơ
export const OptionCard: React.FC<OptionCardProps> = ({
  onPress,
  activeOpacity = 0.85,
  padded = true,
  className = "",
  children,
}) => {
  const cardClass =
    `bg-white rounded-2xl border border-slate-100 ${padded ? "p-3.5" : ""} ${className}`.trim();

  if (!onPress) {
    return (
      <View className={cardClass} style={SHADOW.card}>
        {children}
      </View>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      onPress={onPress}
      className={cardClass}
      style={SHADOW.card}
    >
      {children}
    </TouchableOpacity>
  );
};

export interface OptionIconBadgeProps {
  icon: IoniconName;
  iconColor?: string;
}

// Ô nền bo góc bao quanh biểu tượng 
export const OptionIconBadge: React.FC<OptionIconBadgeProps> = ({
  icon,
  iconColor = "#334155",
}) => (
  <View className="w-8 h-8 rounded-xl bg-slate-100 items-center justify-center mb-2.5">
    <Ionicons name={icon} size={17} color={iconColor} />
  </View>
);

export interface OptionCardTileProps {
  icon: IoniconName;
  iconColor?: string;
  label: string;
  onPress?: () => void;
  children: React.ReactNode;
}

// Ô thông tin dọc 
export const OptionCardTile: React.FC<OptionCardTileProps> = ({
  icon,
  iconColor = "#334155",
  label,
  onPress,
  children,
}) => (
  <OptionCard onPress={onPress} className="flex-1">
    <OptionIconBadge icon={icon} iconColor={iconColor} />
    <Text className="text-[11px] font-geist text-slate-400 mb-0.5">
      {label}
    </Text>
    {children}
  </OptionCard>
);
