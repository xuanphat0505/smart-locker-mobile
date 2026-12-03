import { useState, useEffect, useCallback, useRef } from "react";
import {
  deleteAssistantConversation,
  getAssistantConversations,
} from "@/apis/assistantApi";
import { getErrorMessage } from "@/apis/client";
import { ASSISTANT_HISTORY_PAGE_SIZE } from "@/constants/assistant";
import type { ConversationSummary } from "@/types/assistant.interface";

// Hook tải danh sách hội thoại cũ theo trang, hỗ trợ kéo làm mới, tải thêm và xóa một hội thoại
export const useAssistantHistory = () => {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Mã lượt tải mới nhất để bỏ qua kết quả của lượt cũ khi tải lại nhanh
  const requestIdRef = useRef(0);

  // Tải lại từ trang đầu và thay toàn bộ danh sách bằng kết quả mới
  const loadFirstPage = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setError(null);
    try {
      const result = await getAssistantConversations(
        1,
        ASSISTANT_HISTORY_PAGE_SIZE,
      );
      if (requestId !== requestIdRef.current) return;
      setConversations(result.data);
      setTotal(result.total);
      setPage(1);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(err));
    }
  }, []);

  // Vào màn hình thì hiện trạng thái đang tải và tải trang đầu
  useEffect(() => {
    setIsLoading(true);
    loadFirstPage().finally(() => setIsLoading(false));
  }, [loadFirstPage]);

  // Kéo xuống để làm mới danh sách
  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadFirstPage();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadFirstPage]);

  // Tải trang kế tiếp khi cuộn gần cuối, bỏ qua nếu đã hết hoặc đang tải
  const loadMore = useCallback(async () => {
    if (isLoading || isRefreshing || isLoadingMore) return;
    if (conversations.length >= total) return;

    const requestId = requestIdRef.current;
    setIsLoadingMore(true);
    try {
      const result = await getAssistantConversations(
        page + 1,
        ASSISTANT_HISTORY_PAGE_SIZE,
      );
      if (requestId !== requestIdRef.current) return;
      setConversations((prev) => [...prev, ...result.data]);
      setTotal(result.total);
      setPage(result.page);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoading, isRefreshing, isLoadingMore, conversations.length, total, page]);

  // Xóa một hội thoại trên máy chủ rồi gỡ khỏi danh sách, trả về true khi xóa thành công
  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await deleteAssistantConversation(id);
      setConversations((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    conversations,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh,
    reload: loadFirstPage,
    loadMore,
    remove,
  };
};
