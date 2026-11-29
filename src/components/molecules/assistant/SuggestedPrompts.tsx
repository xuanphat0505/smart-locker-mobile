import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { safeSelection } from "@/utils/haptics";
import { ASSISTANT_SUGGESTED_PROMPTS } from "@/constants/assistant";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

// Trạng thái trống: tiêu đề nêu việc trợ lý làm được và ba câu hỏi gợi ý bấm một chạm
export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({
  onSelect,
}) => {
  // Rung chọn nhẹ rồi gửi câu gợi ý
  const handleSelect = (prompt: string) => {
    safeSelection();
    onSelect(prompt);
  };

  return (
    <View className="flex-1 justify-center px-5">
      <Text className="text-[24px] leading-[32px] font-geist-semibold text-on-surface">
        Ask about your parcels
      </Text>
      <Text className="text-[15px] leading-[22px] font-hanken text-on-surface-variant mt-2 mb-8">
        Check where a parcel is, learn how to use a locker, or report a problem.
      </Text>

      {ASSISTANT_SUGGESTED_PROMPTS.map((prompt) => (
        <TouchableOpacity
          key={prompt}
          activeOpacity={0.7}
          onPress={() => handleSelect(prompt)}
          accessibilityRole="button"
          className="h-12 px-4 mb-2 rounded-md border border-outline bg-surface justify-center"
        >
          <Text className="text-[15px] font-hanken text-on-surface">
            {prompt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
