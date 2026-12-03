import { isSameDay, toValidDate } from "@/utils/format";
import type {
  AssistantMessage,
  ConversationDetail,
} from "@/types/assistant.interface";

// Chuyển tin nhắn đã lưu trên máy chủ sang tin nhắn hiển thị, mã tin ghép từ mã hội thoại và vị trí để luôn ổn định
export const toAssistantMessages = (
  conversation: ConversationDetail,
): AssistantMessage[] =>
  conversation.messages.map((message, index) => ({
    id: `${conversation.id}-${index}`,
    role: message.role,
    text: message.content,
    createdAt: message.createdAt,
  }));

// Hai tin liền nhau thuộc cùng một chuỗi khi cùng người gửi và cùng ngày
export const isSameMessageGroup = (
  a: AssistantMessage | undefined,
  b: AssistantMessage,
): boolean => {
  if (!a || a.role !== b.role) return false;
  const dateA = toValidDate(a.createdAt);
  const dateB = toValidDate(b.createdAt);
  return !dateA || !dateB || isSameDay(dateA, dateB);
};

// Cần chèn đường phân cách ngày trước tin này khi sang ngày mới, tin đầu tiên chỉ có đường kẻ nếu không phải hôm nay
export const shouldShowDaySeparator = (
  previous: AssistantMessage | undefined,
  current: AssistantMessage,
): boolean => {
  const date = toValidDate(current.createdAt);
  if (!date) return false;
  const previousDate = toValidDate(previous?.createdAt);
  return !isSameDay(date, previousDate ?? new Date());
};
