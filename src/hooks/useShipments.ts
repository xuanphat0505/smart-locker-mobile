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
  onRefresh: () => Promise<void>;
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

  // Thống kê số lượng bưu kiện phân theo các trạng thái thực tế
  const counts = useMemo<ShipmentCounts>(() => {
    const groups = groupShipments(shipments);
    return {
      total: shipments.length,
      ready: groups.ready.length,
      delivered: groups.delivered.length,
      overdue: groups.overdue.length,
    };
  }, [shipments]);

  return {
    shipments,
    counts,
    isLoading: isLoading || isInitialLoading,
    refreshing,
    error,
    onRefresh,
    refetch: fetchMyPackages,
  };
}
