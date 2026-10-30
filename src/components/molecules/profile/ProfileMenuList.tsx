import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { OptionCard } from "./OptionCard";
import { COLORS } from "@/constants/theme";

export interface ProfileMenuItem<Id extends string = string> {
  id: Id;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}

interface ProfileMenuListProps<Id extends string> {
  items: readonly ProfileMenuItem<Id>[];
  onPressItem: (id: Id) => void;
}

// Danh sách cài đặt và trợ giúp: một thẻ chứa nhiều hàng có đường kẻ phân cách
export function ProfileMenuList<Id extends string>({
  items,
  onPressItem,
}: ProfileMenuListProps<Id>) {
  return (
    <OptionCard padded={false} className="mt-4 overflow-hidden">
      {items.map((item, index) => (
        <TouchableOpacity
          key={item.id}
          activeOpacity={0.75}
          onPress={() => onPressItem(item.id)}
          className={`flex-row items-center justify-between p-4 ${
            index < items.length - 1 ? "border-b border-slate-100" : ""
          }`}
        >
          <View className="flex-row items-center">
            <Ionicons name={item.icon} size={18} color={COLORS.accent} />
            <Text className="text-[14px] font-hanken-bold text-slate-800 ml-3">
              {item.label}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={COLORS.onSurfaceSubtle} />
        </TouchableOpacity>
      ))}
    </OptionCard>
  );
}
