import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface AssistantErrorLineProps {
  onRetry: () => void;
}

// Dòng lỗi gọn khi không kết nối được trợ lý, nêu rõ việc đã xảy ra và cách xử lý
export const AssistantErrorLine: React.FC<AssistantErrorLineProps> = ({
  onRetry,
}) => (
  <View className="flex-row items-center mb-6">
    <Text className="flex-1 text-[14px] font-hanken text-error">
      Could not reach the assistant.
    </Text>
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onRetry}
      accessibilityRole="button"
      accessibilityLabel="Try again"
      className="h-11 px-2 justify-center"
    >
      <Text className="text-[14px] font-geist-semibold text-on-surface underline">
        Try again
      </Text>
    </TouchableOpacity>
  </View>
);
