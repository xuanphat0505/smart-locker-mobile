import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import type { AssistantAction } from "@/types/assistant.interface";

interface ConfirmActionCardProps {
  action: AssistantAction;
  onConfirm: () => void;
  onCancel: () => void;
}

// Nhãn kết quả hiển thị thay cho nút sau khi người dùng đã quyết định
const RESOLVED_LABEL = {
  SENDING: "Sending...",
  CONFIRMED: "Sent",
  CANCELLED: "Cancelled",
} as const;

// Thẻ xác nhận hành động ghi, trợ lý chỉ thực hiện sau khi người dùng bấm gửi
export const ConfirmActionCard: React.FC<ConfirmActionCardProps> = ({
  action,
  onConfirm,
  onCancel,
}) => {
  // Rung nhẹ rồi báo xác nhận lên màn hình
  const handleConfirm = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onConfirm();
  };

  return (
    <View className="bg-surface rounded-md border border-outline p-4">
      <Text className="text-[15px] font-geist-semibold text-on-surface">
        {action.title}
      </Text>
      <View className="mt-2">
        {action.lines.map((line, index) => (
          <Text
            key={`${index}-${line}`}
            className="text-[14px] font-hanken text-on-surface-variant mt-1"
          >
            {line}
          </Text>
        ))}
      </View>

      {action.state === "PENDING" ? (
        <View className="flex-row items-center justify-end mt-4">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel report"
            className="h-11 px-4 justify-center mr-2"
          >
            <Text className="text-[14px] font-geist text-on-surface-variant">
              Cancel
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityLabel="Send report"
            className="h-11 px-6 rounded bg-primary justify-center"
          >
            <Text className="text-[14px] font-geist-semibold text-on-primary">
              Send
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text className="text-[13px] font-geist text-on-surface-variant mt-4">
          {RESOLVED_LABEL[action.state]}
        </Text>
      )}
    </View>
  );
};
