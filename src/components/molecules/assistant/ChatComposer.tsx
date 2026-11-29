import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import {
  ASSISTANT_COUNTER_THRESHOLD,
  ASSISTANT_MESSAGE_MAX,
} from "@/constants/assistant";

interface ChatComposerProps {
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

// Ô nhập tin nhắn: nút gửi chuyển thành nút dừng khi trợ lý đang trả lời, hiện bộ đếm khi gần giới hạn
export const ChatComposer: React.FC<ChatComposerProps> = ({
  isStreaming,
  onSend,
  onStop,
}) => {
  const [value, setValue] = useState("");
  const canSend = value.trim().length > 0 && !isStreaming;

  // Gửi nội dung đang nhập rồi xóa ô nhập
  const handleSend = () => {
    if (!canSend) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onSend(value);
    setValue("");
  };

  // Dừng lượt trả lời đang chạy
  const handleStop = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onStop();
  };

  return (
    <View className="px-5 pt-2">
      {value.length >= ASSISTANT_COUNTER_THRESHOLD ? (
        <Text className="text-[13px] font-geist text-on-surface-variant text-right mb-1">
          {value.length}/{ASSISTANT_MESSAGE_MAX}
        </Text>
      ) : null}

      <View className="flex-row items-end rounded-xl border border-outline bg-surface pl-4 pr-2 py-2">
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Message"
          placeholderTextColor={COLORS.onSurfaceSubtle}
          multiline
          maxLength={ASSISTANT_MESSAGE_MAX}
          accessibilityLabel="Message"
          className="flex-1 max-h-[120px] min-h-[36px] py-1.5 text-[15px] font-hanken text-on-surface"
        />

        {isStreaming ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleStop}
            accessibilityRole="button"
            accessibilityLabel="Stop reply"
            className="w-11 h-11 rounded-full bg-primary items-center justify-center ml-2"
          >
            <View className="w-3 h-3 rounded-[2px] bg-on-primary" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSend}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend }}
            className={`w-11 h-11 rounded-full items-center justify-center ml-2 ${
              canSend ? "bg-primary" : "bg-surface-highlight"
            }`}
          >
            <Ionicons
              name="arrow-up"
              size={20}
              color={canSend ? COLORS.onPrimary : COLORS.onSurfaceSubtle}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
