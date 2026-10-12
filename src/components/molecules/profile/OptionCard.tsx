import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { SHADOW } from "@/constants/theme";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export interface OptionCardProps {
  // Có onPress thì thẻ bấm được (TouchableOpacity), không có thì chỉ hiển thị (View)
  onPress?: () => void;
  activeOpacity?: number;
  // Bỏ padding mặc định khi thẻ chỉ là khung chứa (ví dụ danh sách menu có hàng tự canh lề)
  padded?: boolean;
  // Lớp bố cục bổ sung như flex-1, flex-row, justify-between
  className?: string;
  children: React.ReactNode;
}

// Thẻ tùy chọn chuẩn của màn hồ sơ: nền trắng, bo góc, viền mảnh và đổ bóng nhẹ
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

export interface OptionCardTileProps {
  icon: IoniconName;
  iconColor?: string;
  label: string;
  onPress?: () => void;
  // Giá trị hiển thị bên dưới nhãn (Text, MarqueeText,...)
  children: React.ReactNode;
}

// Ô thông tin dọc gồm biểu tượng, nhãn và giá trị, chiếm đều chiều ngang hàng chứa nó
export const OptionCardTile: React.FC<OptionCardTileProps> = ({
  icon,
  iconColor = "#334155",
  label,
  onPress,
  children,
}) => (
  <OptionCard onPress={onPress} className="flex-1">
    <Ionicons name={icon} size={16} color={iconColor} />
    <Text className="text-[11px] font-geist text-slate-400 mt-1.5 mb-0.5">
      {label}
    </Text>
    {children}
  </OptionCard>
);
