import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAssistantStore } from "@/store/useAssistantStore";
import { useKeyboardHeight } from "@/hooks/ui/useKeyboardHeight";
import {
  AssistantErrorLine,
  ChatComposer,
  MessageItem,
  SuggestedPrompts,
} from "@/components/molecules/assistant";
import { COLORS } from "@/constants/theme";
import type { AssistantMessage } from "@/types/assistant.interface";

// Màn hình trò chuyện với trợ lý giúp cư dân tra cứu kiện hàng, hỏi cách dùng tủ và báo sự cố
export default function AssistantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const listRef = useRef<FlatList<AssistantMessage>>(null);

  const messages = useAssistantStore((state) => state.messages);
  const status = useAssistantStore((state) => state.status);
  const send = useAssistantStore((state) => state.send);
  const stop = useAssistantStore((state) => state.stop);
  const retry = useAssistantStore((state) => state.retry);
  const reset = useAssistantStore((state) => state.reset);
  const resolveAction = useAssistantStore((state) => state.resolveAction);

  const isEmpty = messages.length === 0 && status !== "error";
  const isStreaming = status === "streaming";

  // Cuộn xuống cuối khi có tin nhắn mới hoặc bàn phím thay đổi để ô nhập và câu trả lời luôn thấy được
  useEffect(() => {
    const timer = setTimeout(
      () => listRef.current?.scrollToEnd({ animated: true }),
      50,
    );
    return () => clearTimeout(timer);
  }, [messages, status, keyboardHeight]);

  // Rời màn hình thì hủy lượt trả lời đang chạy để không tốn tài nguyên
  useEffect(() => () => useAssistantStore.getState().stop(), []);

  // Khi bàn phím mở, chân trang bám sát bàn phím; khi đóng, chừa vùng an toàn phía dưới
  const bottomPadding = keyboardHeight > 0 ? keyboardHeight + 8 : insets.bottom + 8;

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề: quay lại, tên màn hình, bắt đầu hội thoại mới */}
      <View className="flex-row items-center justify-between px-4 mb-2">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          className="w-11 h-11 rounded-full bg-surface border border-outline items-center justify-center"
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.onSurface} />
        </TouchableOpacity>

        <Text className="text-[16px] font-geist-semibold text-on-surface">
          Assistant
        </Text>

        {messages.length > 0 ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={reset}
            accessibilityRole="button"
            accessibilityLabel="New chat"
            className="w-11 h-11 rounded-full bg-surface border border-outline items-center justify-center"
          >
            <Ionicons name="create-outline" size={20} color={COLORS.onSurface} />
          </TouchableOpacity>
        ) : (
          <View className="w-11 h-11" />
        )}
      </View>

      {/* Vùng nội dung: màn hình trống có gợi ý, ngược lại là danh sách hội thoại */}
      {isEmpty ? (
        <SuggestedPrompts onSelect={send} />
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageItem message={item} onResolveAction={resolveAction} />
          )}
          ListFooterComponent={
            status === "error" ? <AssistantErrorLine onRetry={retry} /> : null
          }
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          className="flex-1"
        />
      )}

      <View style={{ paddingBottom: bottomPadding }}>
        <ChatComposer isStreaming={isStreaming} onSend={send} onStop={stop} />
      </View>
    </View>
  );
}
