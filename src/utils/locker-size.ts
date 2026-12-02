import type { LockerItem, LockerSize } from "@/types/shipment.interface";

// Thứ tự kích cỡ từ nhỏ đến lớn để so sánh và duyệt theo mức ưu tiên
export const SIZE_ORDER: LockerSize[] = ["S", "M", "L"];

export const SIZE_RANK: Record<LockerSize, number> = {
  S: 1,
  M: 2,
  L: 3,
};

// Tìm cỡ ngăn nhỏ nhất còn trống mà vẫn chứa được kiện hàng; null khi không còn ngăn nào đủ lớn
export const getPreferredBoxSize = (
  lockers: LockerItem[],
  parcelSize: LockerSize,
): LockerSize | null => {
  const emptySizes = new Set(
    lockers.filter((box) => box.status === "EMPTY").map((box) => box.size),
  );
  const fitting = SIZE_ORDER.filter(
    (size) => SIZE_RANK[size] >= SIZE_RANK[parcelSize] && emptySizes.has(size),
  );
  return fitting[0] ?? null;
};

// Ngăn trống được phép chọn khi đúng cỡ ưu tiên hiện tại
export const isBoxSelectable = (
  box: LockerItem,
  preferredSize: LockerSize | null,
): boolean => box.status === "EMPTY" && box.size === preferredSize;
