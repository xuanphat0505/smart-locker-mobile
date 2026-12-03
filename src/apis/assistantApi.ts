import { fetch } from "expo/fetch";
import { apiClient, BASE_URL } from "./client";
import { ENDPOINTS } from "./endpoints";
import { getStoredAccessToken } from "@/services/storage";
import { createSseParser } from "@/utils/sseParser";
import type {
  AssistantStreamEvent,
  ConversationDetail,
  ConversationPage,
} from "@/types/assistant.interface";

// Lỗi HTTP trả về trước khi luồng SSE được mở, kèm mã trạng thái để xử lý theo từng trường hợp
export class AssistantHttpError extends Error {
  status: number;

  constructor(status: number) {
    super(`Assistant request failed with status ${status}`);
    this.name = "AssistantHttpError";
    this.status = status;
  }
}

interface StreamChatParams {
  message: string;
  conversationId?: string | null;
  signal: AbortSignal;
  onEvent: (event: AssistantStreamEvent) => void;
}

// Gửi yêu cầu chat với token hiện có và nhận về phản hồi chưa đọc body
const openChatStream = async (params: StreamChatParams) => {
  const token = await getStoredAccessToken();
  return fetch(`${BASE_URL}${ENDPOINTS.ASSISTANT.CHAT}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      "ngrok-skip-browser-warning": "true",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      message: params.message,
      ...(params.conversationId
        ? { conversationId: params.conversationId }
        : {}),
    }),
    signal: params.signal,
  });
};

// Gọi một request nhẹ bằng axios để interceptor sẵn có tự làm mới token khi hết hạn, tránh lặp lại logic refresh
const refreshAccessToken = async (signal: AbortSignal) => {
  await apiClient.get(ENDPOINTS.USERS.PROFILE, { signal });
};

// Xác nhận một hành động do trợ lý đề xuất, máy chủ chỉ tạo phiếu ở bước này và chỉ đúng một lần
export const confirmAssistantAction = async (
  actionId: string,
): Promise<{ ticketCode: string; title: string }> => {
  const response = await apiClient.post<{ ticketCode: string; title: string }>(
    ENDPOINTS.ASSISTANT.CONFIRM_ACTION(actionId),
  );
  return response.data;
};

// Lấy một trang danh sách hội thoại cũ của tôi, mới cập nhật nhất lên đầu
export const getAssistantConversations = async (
  page: number,
  limit: number,
): Promise<ConversationPage> => {
  const response = await apiClient.get<ConversationPage>(
    ENDPOINTS.ASSISTANT.CONVERSATIONS,
    { params: { page, limit } },
  );
  return response.data;
};

// Lấy toàn bộ tin nhắn của một hội thoại cũ để hiển thị lại
export const getAssistantConversation = async (
  id: string,
): Promise<ConversationDetail> => {
  const response = await apiClient.get<ConversationDetail>(
    ENDPOINTS.ASSISTANT.CONVERSATION(id),
  );
  return response.data;
};

// Xóa một hội thoại cũ của tôi
export const deleteAssistantConversation = async (
  id: string,
): Promise<void> => {
  await apiClient.delete(ENDPOINTS.ASSISTANT.CONVERSATION(id));
};

// Mở luồng chat và phát từng sự kiện SSE cho đến khi máy chủ đóng kết nối hoặc bị hủy
export const streamAssistantChat = async (
  params: StreamChatParams,
): Promise<void> => {
  let response = await openChatStream(params);

  // Token hết hạn thì làm mới rồi mở lại luồng đúng một lần
  if (response.status === 401) {
    await refreshAccessToken(params.signal);
    response = await openChatStream(params);
  }

  if (!response.ok || !response.body) {
    throw new AssistantHttpError(response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parse = createSseParser<AssistantStreamEvent>(params.onEvent);

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    // stream: true giữ lại byte tiếng Việt bị cắt đôi giữa hai chunk
    parse(decoder.decode(value, { stream: true }));
  }
};
