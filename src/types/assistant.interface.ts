// Trạng thái kiện hàng mà trợ lý hiển thị trong thẻ kiện hàng
export type AssistantParcelStatus = "READY" | "EXPIRING" | "WAITING";

// Dữ liệu một kiện hàng do trợ lý tra cứu được
export interface AssistantParcel {
  id: string;
  boxLabel: string;
  carrier: string;
  status: AssistantParcelStatus;
  detail: string;
}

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
  parcels?: AssistantParcel[];
  source?: string;
  action?: AssistantAction;
}

// Kiện hàng rút gọn do máy chủ gửi xuống, chưa định dạng cho thẻ hiển thị
export interface AssistantServerParcel {
  id: string;
  lockerCode: string;
  boxNumber: number;
  carrierName: string;
  status: string;
  expiredAt?: string;
}

// Các sự kiện SSE máy chủ gửi xuống khi chat, khớp với ChatEvent bên server
export type AssistantStreamEvent =
  | { type: "meta"; conversationId: string }
  | { type: "delta"; text: string }
  | { type: "tool"; name: string; status: "running" | "done" }
  | { type: "parcels"; parcels: AssistantServerParcel[] }
  | { type: "confirm"; actionId: string; title: string; lines: string[] }
  | { type: "error"; code: string; message: string }
  | { type: "done"; usage: { inputTokens: number; outputTokens: number } };

// Trạng thái luồng trả lời của trợ lý
export type AssistantStatus = "idle" | "streaming" | "error";
