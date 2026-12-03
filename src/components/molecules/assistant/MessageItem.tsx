import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { ToolStatusLine } from "./ToolStatusLine";
import { ConfirmActionCard } from "./ConfirmActionCard";
import { TypingBubble } from "./TypingBubble";
import { BoldText } from "./BoldText";
import { formatClock, toValidDate } from "@/utils/format";
import type { AssistantMessage } from "@/types/assistant.interface";

interface MessageItemProps {
  message: AssistantMessage;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  onResolveAction: (messageId: string, confirmed: boolean) => void;
}

// Ghép lớp bo góc cho bong bóng: góc phía người gửi chỉ nhọn hơn khi tin nằm giữa một chuỗi tin liên tiếp
const getBubbleShape = (
  isUser: boolean,
  isFirstInGroup: boolean,
  isLastInGroup: boolean,
): string => {
  // Tên lớp viết nguyên văn để Tailwind quét được, không ghép chuỗi động
  const top = isFirstInGroup
    ? ""
    : isUser
      ? "rounded-tr-[6px]"
      : "rounded-tl-[6px]";
  const bottom = isLastInGroup
    ? ""
    : isUser
      ? "rounded-br-[6px]"
      : "rounded-bl-[6px]";
  return `rounded-[20px] ${top} ${bottom}`;
};

// Bong bóng chữ dùng chung, người dùng bên phải màu chính, trợ lý bên trái màu nền phụ
const Bubble: React.FC<{
  text: string;
  isUser: boolean;
  shape: string;
}> = ({ text, isUser, shape }) => (
  <View
    className={`px-4 py-2.5 max-w-[82%] ${shape} ${
      isUser ? "bg-primary" : "bg-surface border border-outline"
    }`}
  >
    <BoldText
      text={text}
      className={`text-[15px] leading-[22px] font-hanken ${
        isUser ? "text-on-primary" : "text-on-surface"
      }`}
    />
  </View>
);

// Giờ gửi nhỏ dưới tin cuối mỗi chuỗi, bỏ qua khi thiếu thời điểm gửi
const SentTime: React.FC<{ createdAt?: string }> = ({ createdAt }) => {
  const date = toValidDate(createdAt);
  if (!date) return null;
  return (
    <Text className="mt-1 text-[12px] font-hanken text-on-surface-variant">
      {formatClock(date)}
    </Text>
  );
};

// Một tin nhắn theo kiểu ứng dụng nhắn tin: người dùng bên phải, trợ lý bên trái kèm ảnh đại diện ở tin cuối mỗi chuỗi
export const MessageItem: React.FC<MessageItemProps> = React.memo(
  ({ message, isFirstInGroup, isLastInGroup, onResolveAction }) => {
    const spacing = isLastInGroup ? "mb-4" : "mb-0.5";
    const shape = getBubbleShape(
      message.role === "user",
      isFirstInGroup,
      isLastInGroup,
    );

    if (message.role === "user") {
      return (
        <View className={`items-end ${spacing}`}>
          <Bubble text={message.text} isUser shape={shape} />
          {isLastInGroup ? <SentTime createdAt={message.createdAt} /> : null}
        </View>
      );
    }

    const hasContent = Boolean(
      message.text || message.tool || message.action,
    );

    return (
      <View className={`flex-row items-end ${spacing}`}>
        {/* Ảnh đại diện chỉ hiện ở tin cuối chuỗi, các tin trên chừa chỗ trống để thẳng hàng */}
        <View className="w-8 mr-2">
          {isLastInGroup ? (
            <View className="w-8 h-8 rounded-full bg-surface border border-outline items-center justify-center">
              <Ionicons
                name="cube-outline"
                size={16}
                color={COLORS.onSurface}
              />
            </View>
          ) : null}
        </View>

        <View className="flex-1 items-start">
          {message.tool ? <ToolStatusLine tool={message.tool} /> : null}

          {message.text ? (
            <Bubble text={message.text} isUser={false} shape={shape} />
          ) : null}

          {message.text && isLastInGroup ? (
            <SentTime createdAt={message.createdAt} />
          ) : null}

          {!hasContent ? <TypingBubble /> : null}

          {message.action ? (
            <View className="mt-2 self-stretch">
              <ConfirmActionCard
                action={message.action}
                onConfirm={() => onResolveAction(message.id, true)}
                onCancel={() => onResolveAction(message.id, false)}
              />
            </View>
          ) : null}

          {message.source ? (
            <Text className="text-[13px] font-hanken text-on-surface-variant mt-2">
              From: <Text className="underline">{message.source}</Text>
            </Text>
          ) : null}
        </View>
      </View>
    );
  },
);

MessageItem.displayName = "MessageItem";
