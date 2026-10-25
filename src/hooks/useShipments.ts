import { useState, useEffect, useCallback, useMemo } from "react";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";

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

export interface ShipmentGroups {
  ready: ShipmentItem[];
  overdue: ShipmentItem[];
  delivered: ShipmentItem[];
}

// Kiểm tra kiện hàng còn trong hạn chờ lấy tại tủ
export const isShipmentReady = (s: ShipmentItem): boolean =>
  s.status === "WAITING_FOR_PICKUP" || s.status === "ready";

// Kiểm tra kiện hàng đã quá thời hạn lưu tủ
export const isShipmentOverdue = (s: ShipmentItem): boolean =>
  s.status === "OVERDUE" || s.status === "overdue";

// Kiểm tra kiện hàng đã được người nhận lấy thành công
export const isShipmentDelivered = (s: ShipmentItem): boolean =>
  s.status === "PICKED_UP" || s.status === "delivered";

// Phân nhóm danh sách bưu kiện thành ba nhóm trạng thái tương ứng
export const groupShipments = (items: ShipmentItem[]): ShipmentGroups => ({
  ready: items.filter(isShipmentReady),
  overdue: items.filter(isShipmentOverdue),
  delivered: items.filter(isShipmentDelivered),
});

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
