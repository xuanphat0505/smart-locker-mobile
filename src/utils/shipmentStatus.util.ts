import { ShipmentItem } from "@/store/useLockerStore";

export interface ShipmentUrgencyDisplay {
  bannerTitle: string;
  badgeText: string;
  badgeBg: string;
  badgeTextColor: string;
  timeSubtitle: string;
  themeColor: string;
  iconName: any;
  isOverdue: boolean;
  isFinalDay: boolean;
  hoursElapsed: number;
}

// Tính toán thời gian lưu kho và chuẩn hóa nội dung hiển thị theo từng gói cước
export const getShipmentUrgencyDisplay = (
  shipment: ShipmentItem,
  isVip: boolean = false,
): ShipmentUrgencyDisplay => {
  let hoursElapsed = 0;
  if (shipment.droppedOffAt) {
    const droppedAt = new Date(shipment.droppedOffAt).getTime();
    hoursElapsed = Math.max(0, Math.ceil((Date.now() - droppedAt) / (3600 * 1000)));
  } else if (shipment.createdAt) {
    const createdAt = new Date(shipment.createdAt).getTime();
    hoursElapsed = Math.max(0, Math.ceil((Date.now() - createdAt) / (3600 * 1000)));
  } else if (shipment.expiresInMinutes !== undefined) {
    hoursElapsed = Math.max(0, Math.round((2880 - shipment.expiresInMinutes) / 60));
  }

  // Chặng 4: Quá 48 giờ chờ Ban Quản Lý thu hồi về kho
  if (hoursElapsed >= 48) {
    return {
      bannerTitle: "Storage limit exceeded (48h+)",
      badgeText: "Pending retrieval",
      badgeBg: "bg-slate-700",
      badgeTextColor: "text-slate-200",
      timeSubtitle: "Please contact building management",
      themeColor: "#64748B",
      iconName: "lock-closed-outline",
      isOverdue: true,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  // Chặng 3: Từ 24 đến 48 giờ - Hạn chót lấy hàng trước khi chuyển kho
  if (hoursElapsed >= 24) {
    const hoursLeft = Math.max(1, 48 - hoursElapsed);
    const feeText = isVip ? "25.000đ" : "30.000đ";
    return {
      bannerTitle: "Final day for pickup",
      badgeText: `Final day · ${feeText}`,
      badgeBg: "bg-rose-500/20",
      badgeTextColor: "text-rose-300",
      timeSubtitle: `${hoursLeft}h left before retrieval · Fee: ${feeText}`,
      themeColor: "#EF4444",
      iconName: "time-outline",
      isOverdue: true,
      isFinalDay: true,
      hoursElapsed,
    };
  }

  // Chặng 2: Từ 12 đến 24 giờ - Quá hạn lưu kho bước 1 phát sinh phí
  if (hoursElapsed >= 12) {
    const overdueHours = Math.max(1, hoursElapsed - 12);
    const feeText = isVip ? "10.000đ" : "15.000đ";
    return {
      bannerTitle: "Storage fee applied",
      badgeText: `Overdue · ${feeText}`,
      badgeBg: "bg-amber-500/20",
      badgeTextColor: "text-amber-300",
      timeSubtitle: `${overdueHours}h overdue · Pickup fee: ${feeText}`,
      themeColor: "#F59E0B",
      iconName: "alert-circle-outline",
      isOverdue: true,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  // Chặng 1: 12 giờ đầu - Thời gian lưu kho tiêu chuẩn
  const hoursRemaining = Math.max(1, 12 - hoursElapsed);
  if (isVip) {
    return {
      bannerTitle: "Ready for pickup",
      badgeText: "Member · 0đ",
      badgeBg: "bg-emerald-500/20",
      badgeTextColor: "text-emerald-300",
      timeSubtitle: `Free pickup · ${hoursRemaining}h standard left`,
      themeColor: "#10B981",
      iconName: "checkmark-circle-outline",
      isOverdue: false,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  return {
    bannerTitle: "Ready for pickup",
    badgeText: "5.000đ / pickup",
    badgeBg: "bg-blue-500/20",
    badgeTextColor: "text-blue-300",
    timeSubtitle: `5.000đ fee · ${hoursRemaining}h before extra fee`,
    themeColor: "#2F69FE",
    iconName: "cube-outline",
    isOverdue: false,
    isFinalDay: false,
    hoursElapsed,
  };
};

// Sắp xếp danh sách bưu kiện ưu tiên bưu kiện cần xử lý gấp lên trước
export const sortShipmentsByUrgency = (shipments: ShipmentItem[]): ShipmentItem[] => {
  return [...shipments].sort((a, b) => {
    const aOverdue = a.status === "OVERDUE" || a.status === "overdue" ? 1 : 0;
    const bOverdue = b.status === "OVERDUE" || b.status === "overdue" ? 1 : 0;
    if (aOverdue !== bOverdue) {
      return bOverdue - aOverdue;
    }
    const aMin = a.expiresInMinutes ?? 2880;
    const bMin = b.expiresInMinutes ?? 2880;
    return aMin - bMin;
  });
};
