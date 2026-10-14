import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ISSUE_CATEGORIES } from "@/constants/issue";
import type { IssueCategory } from "@/types/issue.interface";

interface IssueCategoryChipsProps {
  value: IssueCategory;
  onChange: (category: IssueCategory) => void;
}

// Hàng chip chọn nhóm vấn đề cần báo cáo
export const IssueCategoryChips: React.FC<IssueCategoryChipsProps> = ({
  value,
  onChange,
}) => {
  return (
    <View className="mb-4">
      <Text className="text-[13px] font-geist text-on-surface-variant mb-1.5 tracking-[0.2px]">
        Category
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {ISSUE_CATEGORIES.map((item) => {
          const isActive = item.id === value;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => onChange(item.id)}
              className={`px-3.5 py-2 rounded-lg border ${
                isActive
                  ? "bg-primary border-primary"
                  : "bg-white border-slate-200"
              }`}
            >
              <Text
                className={`text-[13px] font-hanken-bold ${
                  isActive ? "text-white" : "text-slate-600"
                }`}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
