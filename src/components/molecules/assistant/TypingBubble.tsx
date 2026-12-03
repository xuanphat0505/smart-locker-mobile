import React from "react";
import { View } from "react-native";
import { COLORS } from "@/constants/theme";

// Bong bóng ba chấm báo trợ lý đang soạn câu trả lời, hiện khi tin trợ lý chưa có nội dung
export const TypingBubble: React.FC = () => (
  <View
    accessibilityLabel="Assistant is typing"
    className="flex-row items-center rounded-[20px] bg-surface border border-outline px-4 py-4"
  >
    {[0, 1, 2].map((dot) => (
      <View
        key={dot}
        className={`w-2 h-2 rounded-full ${dot > 0 ? "ml-1.5" : ""}`}
        style={{ backgroundColor: COLORS.onSurfaceSubtle }}
      />
    ))}
  </View>
);
