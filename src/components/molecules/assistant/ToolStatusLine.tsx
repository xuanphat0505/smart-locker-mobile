import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "@/constants/theme";
import type { AssistantToolStatus } from "@/types/assistant.interface";

interface ToolStatusLineProps {
  tool: AssistantToolStatus;
}

// Dòng trạng thái công cụ đang chạy: chấm nhỏ tĩnh và chữ mờ, chấm đổi sang xanh khi hoàn tất
export const ToolStatusLine: React.FC<ToolStatusLineProps> = ({ tool }) => (
  <View className="flex-row items-center mb-2">
    <View
      className="w-2 h-2 rounded-full mr-2"
      style={{
        backgroundColor: tool.done ? COLORS.success : COLORS.onSurfaceSubtle,
      }}
    />
    <Text className="text-[13px] font-hanken text-on-surface-variant">
      {tool.label}
    </Text>
  </View>
);
