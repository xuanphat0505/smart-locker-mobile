import React, { useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAssistantStore } from "@/store/useAssistantStore";
import { useAssistantHistory } from "@/hooks/assistant/useAssistantHistory";
import { ConversationRow } from "@/components/molecules/assistant";
import { showErrorToast } from "@/config/toastConfig";
import { COLORS } from "@/constants/theme";
import type { ConversationSummary } from "@/types/assistant.interface";

// Màn hình lịch sử trò chuyện: liệt kê hội thoại cũ với trợ lý, mở lại để xem và nhắn tiếp hoặc xóa
export default function AssistantHistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    conversations,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh,
    reload,
    loadMore,
    remove,
  } = useAssistantHistory();

  // Mở hội thoại cũ vào màn hình chat rồi quay lại màn hình đó, mở lỗi thì ở lại danh sách
  const handleOpen = useCallback(
    async (id: string) => {
      const opened = await useAssistantStore.getState().loadConversation(id);
      if (opened) router.back();
    },
    [router],
  );

  // Hỏi xác nhận trước khi xóa, nếu đang mở đúng hội thoại này thì dọn luôn màn hình chat
  const handleDelete = useCallback(
    (conversation: ConversationSummary) => {
      Alert.alert("Delete chat?", "This conversation will be removed.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const removed = await remove(conversation.id);
            if (!removed) {
              showErrorToast("Could not delete chat", "Please try again.");
              return;
            }
            const store = useAssistantStore.getState();
            if (store.conversationId === conversation.id) store.reset();
          },
        },
      ]);
    },
    [remove],
  );

  // Nội dung theo trạng thái: đang tải, lỗi khi chưa có dữ liệu, trống hoặc danh sách
  const renderBody = () => {
    if (isLoading) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={COLORS.onSurfaceSubtle} />
        </View>
      );
    }

    if (error && conversations.length === 0) {
      return (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-[14px] font-hanken text-error text-center">
            Could not load your chats.
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={reload}
            accessibilityRole="button"
            accessibilityLabel="Try again"
            className="h-11 px-4 justify-center"
          >
            <Text className="text-[14px] font-geist-semibold text-on-surface underline">
              Try again
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ConversationRow
            conversation={item}
            onOpen={handleOpen}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <Text className="mt-16 text-center text-[14px] font-hanken text-on-surface-variant">
            No chats yet. Ask the assistant anything to start one.
          </Text>
        }
        ListFooterComponent={
          isLoadingMore ? (
            <ActivityIndicator
              className="my-4"
              color={COLORS.onSurfaceSubtle}
            />
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 16,
        }}
        className="flex-1"
      />
    );
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề: quay lại và tên màn hình */}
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
          Chat history
        </Text>

        <View className="w-11 h-11" />
      </View>

      {renderBody()}
    </View>
  );
}
