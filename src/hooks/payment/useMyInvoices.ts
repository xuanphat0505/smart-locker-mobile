import { useCallback, useState } from "react";
import { paymentApi } from "@/apis/paymentApi";
import { Invoice, SubscriptionReceipt } from "@/types";

const PAGE_SIZE = 20;

// Quản lý dữ liệu hóa đơn của cư dân: tải trang đầu, tải thêm trang sau, làm mới và trạng thái lỗi
export const useMyInvoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [receipts, setReceipts] = useState<SubscriptionReceipt[]>([]);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tải lại từ trang đầu, isRefresh để phân biệt kéo làm mới với lần mở đầu tiên
  const reload = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const data = await paymentApi.getMyInvoices(1, PAGE_SIZE);
      setInvoices(data.invoices);
      setReceipts(data.subscriptionReceipts);
      setAsOf(data.asOf);
      setPage(1);
      setHasNext(data.pagination.hasNext);
    } catch {
      setError("Could not load your invoices. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Tải trang kế tiếp và nối vào danh sách hiện có
  const loadMore = useCallback(async () => {
    if (!hasNext || loading || loadingMore || refreshing) return;
    setLoadingMore(true);
    try {
      const data = await paymentApi.getMyInvoices(page + 1, PAGE_SIZE);
      setInvoices((prev) => [...prev, ...data.invoices]);
      setPage(data.pagination.page);
      setHasNext(data.pagination.hasNext);
    } catch {
      setError("Could not load more invoices.");
    } finally {
      setLoadingMore(false);
    }
  }, [hasNext, loading, loadingMore, refreshing, page]);

  return {
    invoices,
    receipts,
    asOf,
    hasNext,
    loading,
    loadingMore,
    refreshing,
    error,
    reload,
    loadMore,
  };
};
