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
  title?: string;
  items: readonly ProfileMenuItem<Id>[];
  onPressItem: (id: Id) => void;
}

// Một nhóm mục cài đặt: tiêu đề nhóm tùy chọn và một thẻ chứa nhiều hàng có đường kẻ phân cách
export function ProfileMenuList<Id extends string>({
  title,
  items,
  onPressItem,
}: ProfileMenuListProps<Id>) {
  return (
    <View className="mt-4">
      {title ? (
        <Text className="text-[12px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
          {title}
        </Text>
      ) : null}
      <OptionCard padded={false} className="overflow-hidden">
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
    </View>
  );
}
