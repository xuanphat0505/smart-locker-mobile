import { create } from "zustand";
import { isAxiosError } from "axios";
import {
  confirmAssistantAction,
  getAssistantConversation,
  streamAssistantChat,
} from "@/apis/assistantApi";
import { showErrorToast, showSuccessToast } from "@/config/toastConfig";
import {
  ASSISTANT_MESSAGE_MAX,
  ASSISTANT_TEXT_FLUSH_MS,
  ASSISTANT_TOOL_FALLBACK_LABEL,
  ASSISTANT_TOOL_LABELS,
} from "@/constants/assistant";
import { toAssistantMessages } from "@/utils/assistantConversation";
import type {
  AssistantActionState,
  AssistantMessage,
  AssistantStatus,
} from "@/types/assistant.interface";

interface AssistantState {
  messages: AssistantMessage[];
  status: AssistantStatus;
  lastQuestion: string | null;
  conversationId: string | null;
  send: (text: string) => Promise<void>;
  stop: () => void;
  retry: () => Promise<void>;
  resolveAction: (messageId: string, confirmed: boolean) => Promise<void>;
  loadConversation: (id: string) => Promise<boolean>;
  reset: () => void;
}

// Bộ hủy của lượt trả lời đang chạy, nằm ngoài state vì không cần render lại giao diện
let activeController: AbortController | null = null;

// Sinh mã tin nhắn tăng dần duy nhất trong phiên
let messageCounter = 0;
const nextMessageId = () => {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
};

// Store hội thoại với trợ lý, nhận câu trả lời dần qua SSE từ máy chủ
export const useAssistantStore = create<AssistantState>((set, get) => {
  // Cập nhật tin nhắn trợ lý đang trả lời bằng một hàm biến đổi
  const patchAssistant = (
    id: string,
    patch: (message: AssistantMessage) => AssistantMessage,
  ) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === id ? patch(message) : message,
      ),
    }));

  // Chuyển trạng thái sang lỗi và xóa tin nhắn trợ lý còn rỗng để dòng lỗi hiển thị gọn
  const failReply = (assistantId: string) =>
    set((state) => ({
      status: "error",
      messages: state.messages.filter(
        (message) => message.id !== assistantId || message.text.length > 0,
      ),
    }));

  // Chạy một lượt trả lời: gửi câu hỏi lên máy chủ và gắn chữ nhận được vào tin nhắn trợ lý mới
  const runReply = async (question: string) => {
    const controller = new AbortController();
    activeController = controller;
    const assistantId = nextMessageId();

    set((state) => ({
      status: "streaming",
      messages: [
        ...state.messages,
        {
          id: assistantId,
          role: "assistant",
          text: "",
          createdAt: new Date().toISOString(),
        },
      ],
    }));

    // Gom chữ nhận được và cập nhật giao diện theo nhịp để tránh vẽ lại danh sách cho từng token
    let pendingText = "";
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    const flushText = () => {
      flushTimer = null;
      if (!pendingText) return;
      const chunk = pendingText;
      pendingText = "";
      patchAssistant(assistantId, (m) => ({ ...m, text: m.text + chunk }));
    };
    const queueText = (text: string) => {
      pendingText += text;
      if (!flushTimer) {
        flushTimer = setTimeout(flushText, ASSISTANT_TEXT_FLUSH_MS);
      }
    };

    // Luồng chỉ hợp lệ khi kết thúc bằng sự kiện done, thiếu done nghĩa là bị ngắt giữa chừng
    let finished = false;
    let failed = false;

    try {
      await streamAssistantChat({
        message: question,
        conversationId: get().conversationId,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "meta") {
            set({ conversationId: event.conversationId });
          } else if (event.type === "delta") {
            queueText(event.text);
          } else if (event.type === "tool") {
            const labels =
              ASSISTANT_TOOL_LABELS[event.name] ??
              ASSISTANT_TOOL_FALLBACK_LABEL;
            const done = event.status === "done";
            patchAssistant(assistantId, (m) => ({
              ...m,
              tool: { label: done ? labels.done : labels.running, done },
            }));
          } else if (event.type === "confirm") {
            patchAssistant(assistantId, (m) => ({
              ...m,
              action: {
                id: event.actionId,
                title: event.title,
                lines: event.lines,
                state: "PENDING",
              },
            }));
          } else if (event.type === "error") {
            if (__DEV__) console.log("[Assistant] Server error:", event.code);
            failed = true;
          } else {
            finished = true;
          }
        },
      });
    } catch (error) {
      if (!controller.signal.aborted) {
        if (__DEV__) console.log("[Assistant] Stream failed:", error);
        failed = true;
      }
    } finally {
      if (flushTimer) clearTimeout(flushTimer);
      flushText();
      if (!controller.signal.aborted) {
        if (failed || !finished) failReply(assistantId);
        else set({ status: "idle" });
      }
      if (activeController === controller) activeController = null;
    }
  };

  return {
    messages: [],
    status: "idle",
    lastQuestion: null,
    conversationId: null,

    // Gửi câu hỏi của người dùng rồi bắt đầu lượt trả lời
    send: async (text) => {
      const question = text.trim().slice(0, ASSISTANT_MESSAGE_MAX);
      if (!question || get().status === "streaming") return;

      set((state) => ({
        lastQuestion: question,
        messages: [
          ...state.messages,
          {
            id: nextMessageId(),
            role: "user",
            text: question,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
      await runReply(question);
    },

    // Dừng lượt trả lời đang chạy và giữ lại phần chữ đã nhận
    stop: () => {
      activeController?.abort();
      activeController = null;
      set((state) => ({
        status: "idle",
        messages: state.messages.filter(
          (message) =>
            message.role === "user" ||
            Boolean(
              message.text ||
                message.tool ||
                message.source ||
                message.action,
            ),
        ),
      }));
    },

    // Thử lại câu hỏi gần nhất sau khi gặp lỗi mà không lặp tin nhắn người dùng
    retry: async () => {
      const { lastQuestion, status } = get();
      if (!lastQuestion || status === "streaming") return;
      await runReply(lastQuestion);
    },

    // Hủy cục bộ hoặc gửi xác nhận lên máy chủ, phiếu chỉ được tạo khi máy chủ nhận xác nhận
    resolveAction: async (messageId, confirmed) => {
      const action = get().messages.find(
        (message) => message.id === messageId,
      )?.action;
      if (!action || action.state !== "PENDING") return;

      // Đổi trạng thái thẻ trên tin nhắn tương ứng
      const setState = (state: AssistantActionState) =>
        patchAssistant(messageId, (message) => ({
          ...message,
          action: message.action ? { ...message.action, state } : undefined,
        }));

      if (!confirmed) {
        setState("CANCELLED");
        return;
      }

      setState("SENDING");
      try {
        const issue = await confirmAssistantAction(action.id);
        setState("CONFIRMED");
        showSuccessToast("Report sent", `Ticket ${issue.ticketCode}`);
      } catch (error) {
        // Lỗi thì trả thẻ về trạng thái chờ, riêng 404 nghĩa là yêu cầu đã hết hạn hoặc đã được dùng
        const isExpired =
          isAxiosError(error) && error.response?.status === 404;
        setState(isExpired ? "CANCELLED" : "PENDING");
        showErrorToast(
          isExpired ? "Request expired" : "Could not send report",
          isExpired
            ? "Ask the assistant to prepare it again."
            : "Please try again.",
        );
      }
    },

    // Mở lại một hội thoại cũ: tải nội dung từ máy chủ rồi thay vào màn hình chat, gửi tiếp sẽ nối vào đúng hội thoại đó
    loadConversation: async (id) => {
      try {
        const conversation = await getAssistantConversation(id);
        activeController?.abort();
        activeController = null;
        set({
          messages: toAssistantMessages(conversation),
          status: "idle",
          lastQuestion: null,
          conversationId: conversation.id,
        });
        return true;
      } catch (error) {
        if (__DEV__) console.log("[Assistant] Load conversation failed:", error);
        showErrorToast(
          "Could not open chat",
          "This conversation may have been deleted.",
        );
        return false;
      }
    },

    // Xóa hội thoại và hủy lượt trả lời đang chạy để bắt đầu cuộc mới
    reset: () => {
      activeController?.abort();
      activeController = null;
      set({
        messages: [],
        status: "idle",
        lastQuestion: null,
        conversationId: null,
      });
    },
  };
});
