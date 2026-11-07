import { useState, useEffect, useCallback, useMemo } from "react";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";
import { groupShipments } from "@/utils/shipmentStatus";

interface UseShipmentsOptions {
  autoFetch?: boolean;
}

interface ShipmentCounts {
  total: number;
  ready: number;
  delivered: number;
  overdue: number;
}

interface UseShipmentsReturn {
  shipments: ShipmentItem[];
  counts: ShipmentCounts;
  isLoading: boolean;
  refreshing: boolean;
  error: string | null;
  hasMore: boolean;
  isLoadingMore: boolean;
  onRefresh: () => Promise<void>;
  onLoadMore: () => void;
  refetch: () => Promise<ShipmentItem[]>;
}

// Hook dùng chung xử lý gọi API lấy danh sách bưu kiện và quản lý trạng thái làm mới
export function useShipments(
  options: UseShipmentsOptions = { autoFetch: true },
): UseShipmentsReturn {
  const shipments = useLockerStore((state) => state.shipments);
  const fetchMyPackages = useLockerStore((state) => state.fetchMyPackages);
  const isLoading = useLockerStore((state) => state.isLoading);
  const error = useLockerStore((state) => state.error);
  const shipmentCounts = useLockerStore((state) => state.shipmentCounts);
  const hasMore = useLockerStore((state) => state.hasMoreShipments);
  const isLoadingMore = useLockerStore((state) => state.isLoadingMoreShipments);
  const loadMoreMyPackages = useLockerStore((state) => state.loadMoreMyPackages);
  const [refreshing, setRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(
    options.autoFetch ? shipments.length === 0 : false,
  );

  // Tải danh sách bưu kiện từ máy chủ khi hook được gắn vào component
  useEffect(() => {
    if (options.autoFetch) {
      fetchMyPackages().finally(() => {
        setIsInitialLoading(false);
      });
    }
  }, [fetchMyPackages, options.autoFetch]);

  // Kéo xuống để làm mới danh sách bưu kiện kèm cập nhật cờ refreshing
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchMyPackages();
    } finally {
      setRefreshing(false);
    }
  }, [fetchMyPackages]);

  // Tải trang kế tiếp khi người dùng cuộn gần cuối danh sách
  const onLoadMore = useCallback(() => {
    loadMoreMyPackages();
  }, [loadMoreMyPackages]);

  // Số lượng theo trạng thái lấy từ máy chủ để đúng trên toàn bộ danh sách, chưa có thì tính tạm từ phần đã tải
  const counts = useMemo<ShipmentCounts>(() => {
    if (shipmentCounts) return shipmentCounts;
    const groups = groupShipments(shipments);
    return {
      total: shipments.length,
      ready: groups.ready.length,
      delivered: groups.delivered.length,
      overdue: groups.overdue.length,
    };
  }, [shipmentCounts, shipments]);

  return {
    shipments,
    counts,
    isLoading: isLoading || isInitialLoading,
    refreshing,
    error,
    hasMore,
    isLoadingMore,
    onRefresh,
    onLoadMore,
    refetch: fetchMyPackages,
  };
}
