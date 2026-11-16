import { useState, useEffect, useCallback } from "react";
import { issueApi } from "@/apis/issueApi";
import { getErrorMessage } from "@/apis/client";
import type { IssueDetail } from "@/types/issue.interface";

// Hook tải chi tiết một phiếu của tôi kèm trạng thái đang tải, lỗi và thử lại
export const useIssueDetail = (id?: string) => {
  const [issue, setIssue] = useState<IssueDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Gọi máy chủ lấy chi tiết phiếu và ghi nhận lỗi nếu có
  const load = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      setIssue(await issueApi.getMyIssue(id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { issue, isLoading, error, retry: load };
};
