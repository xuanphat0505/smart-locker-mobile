import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { formatRelativeTime } from "@/utils/format";
import type { ConversationSummary } from "@/types/assistant.interface";

interface ConversationRowProps {
  conversation: ConversationSummary;
  onOpen: (id: string) => void;
  onDelete: (conversation: ConversationSummary) => void;
}

// Một dòng hội thoại cũ gồm tiêu đề, thời gian cập nhật và nút xóa riêng để không bấm nhầm
export const ConversationRow = React.memo(function ConversationRow({
  conversation,
  onOpen,
  onDelete,
}: ConversationRowProps) {
  return (
    <View className="flex-row items-center rounded-2xl bg-surface border border-outline mb-3">
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onOpen(conversation.id)}
        accessibilityRole="button"
        accessibilityLabel={`Open chat: ${conversation.title}`}
        className="flex-1 min-h-[64px] justify-center pl-4 py-3"
      >
        <Text
          numberOfLines={1}
          className="text-[15px] font-geist-semibold text-on-surface"
        >
          {conversation.title}
        </Text>
        <Text className="mt-1 text-[13px] font-hanken text-on-surface-variant">
          {formatRelativeTime(conversation.updatedAt)} ·{" "}
          {conversation.messageCount} messages
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onDelete(conversation)}
        accessibilityRole="button"
        accessibilityLabel="Delete chat"
        className="w-12 h-12 items-center justify-center"
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={COLORS.onSurfaceSubtle}
        />
      </TouchableOpacity>
    </View>
  );
});
