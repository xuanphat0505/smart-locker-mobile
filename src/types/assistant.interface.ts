// Trạng thái xử lý của một hành động ghi cần người dùng xác nhận
export type AssistantActionState =
  | "PENDING"
  | "SENDING"
  | "CONFIRMED"
  | "CANCELLED";

// Hành động cần người dùng xác nhận trước khi thực hiện, ví dụ tạo phiếu sự cố
export interface AssistantAction {
  id: string;
  title: string;
  lines: string[];
  state: AssistantActionState;
}

// Dòng trạng thái công cụ mà trợ lý đang hoặc đã chạy
export interface AssistantToolStatus {
  label: string;
  done: boolean;
}

// Một tin nhắn trong hội thoại với trợ lý
export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  tool?: AssistantToolStatus;
  source?: string;
  action?: AssistantAction;
  createdAt?: string;
}

// Các sự kiện SSE máy chủ gửi xuống khi chat, khớp với ChatEvent bên server
export type AssistantStreamEvent =
  | { type: "meta"; conversationId: string }
  | { type: "delta"; text: string }
  | { type: "tool"; name: string; status: "running" | "done" }
  | { type: "confirm"; actionId: string; title: string; lines: string[] }
  | { type: "error"; code: string; message: string }
  | { type: "done"; usage: { inputTokens: number; outputTokens: number } };

// Trạng thái luồng trả lời của trợ lý
export type AssistantStatus = "idle" | "streaming" | "error";

// Tóm tắt một hội thoại cũ hiển thị trong danh sách lịch sử
export interface ConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
  messageCount: number;
}

// Một trang danh sách hội thoại do máy chủ trả về
export interface ConversationPage {
  data: ConversationSummary[];
  total: number;
  page: number;
  limit: number;
}

// Tin nhắn đã lưu trên máy chủ, chỉ có nội dung chữ
export interface ConversationServerMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

// Toàn bộ nội dung một hội thoại cũ
export interface ConversationDetail {
  id: string;
  title: string;
  updatedAt: string;
  messages: ConversationServerMessage[];
}
