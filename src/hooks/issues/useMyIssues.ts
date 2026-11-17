import { useState, useEffect, useCallback, useRef } from "react";
import { issueApi } from "@/apis/issueApi";
import { getErrorMessage } from "@/apis/client";
import { ISSUE_PAGE_SIZE } from "@/constants/issue";
import type { IssueStatus, IssueSummary } from "@/types/issue.interface";

// Hook tải danh sách phiếu của tôi theo trang, hỗ trợ lọc trạng thái, kéo làm mới và tải thêm
export const useMyIssues = (status?: IssueStatus) => {
  const [issues, setIssues] = useState<IssueSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Mã lượt tải mới nhất để bỏ qua kết quả của lượt cũ khi đổi bộ lọc nhanh
  const requestIdRef = useRef(0);

  // Tải lại từ trang đầu và thay toàn bộ danh sách bằng kết quả mới
  const loadFirstPage = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setError(null);
    try {
      const result = await issueApi.getMyIssues(1, ISSUE_PAGE_SIZE, status);
      if (requestId !== requestIdRef.current) return;
      setIssues(result.data);
      setTotal(result.total);
      setPage(1);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(err));
    }
  }, [status]);

  // Mỗi lần đổi bộ lọc thì xóa danh sách cũ, hiện trạng thái đang tải và tải lại trang đầu
  useEffect(() => {
    setIssues([]);
    setIsLoading(true);
    loadFirstPage().finally(() => {
      setIsLoading(false);
    });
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
    if (issues.length >= total) return;

    const requestId = requestIdRef.current;
    setIsLoadingMore(true);
    try {
      const result = await issueApi.getMyIssues(
        page + 1,
        ISSUE_PAGE_SIZE,
        status,
      );
      if (requestId !== requestIdRef.current) return;
      setIssues((prev) => [...prev, ...result.data]);
      setTotal(result.total);
      setPage(result.page);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoading, isRefreshing, isLoadingMore, issues.length, total, page, status]);

  return {
    issues,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh,
    reload: loadFirstPage,
    loadMore,
  };
};
