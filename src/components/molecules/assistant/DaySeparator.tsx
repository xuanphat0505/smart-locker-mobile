import React from "react";
import { View, Text } from "react-native";
import { formatDayLabel } from "@/utils/format";

interface DaySeparatorProps {
  date?: string;
}

// Đường kẻ kèm nhãn ngày chèn giữa các tin nhắn khi sang ngày mới
export const DaySeparator: React.FC<DaySeparatorProps> = ({ date }) => (
  <View className="flex-row items-center my-4">
    <View className="flex-1 h-px bg-outline" />
    <Text className="mx-3 text-[12px] font-hanken text-on-surface-variant">
      {formatDayLabel(date)}
    </Text>
    <View className="flex-1 h-px bg-outline" />
  </View>
);
