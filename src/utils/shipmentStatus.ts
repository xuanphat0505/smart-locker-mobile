import { ShipmentItem } from "@/store/useLockerStore";
import { PricingSnapshot } from "@/types";
import { DEFAULT_PRICING } from "@/constants/pricing";
import {
  findTier,
  formatDong,
  getSubscriberFreeHours,
  getTierFee,
} from "@/utils/pricing";
import { COLORS } from "@/constants/theme";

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
  pricing: PricingSnapshot = DEFAULT_PRICING,
): ShipmentUrgencyDisplay => {
  const { t1Hours, t2Hours, t3Hours } = pricing.policy;
  const freeTier = findTier(pricing.tiers, "FREE");
  const tier1 = findTier(pricing.tiers, "TIER_1");
  const tier2 = findTier(pricing.tiers, "TIER_2");

  let hoursElapsed = 0;
  if (shipment.droppedOffAt) {
    const droppedAt = new Date(shipment.droppedOffAt).getTime();
    hoursElapsed = Math.max(0, Math.ceil((Date.now() - droppedAt) / (3600 * 1000)));
  } else if (shipment.createdAt) {
    const createdAt = new Date(shipment.createdAt).getTime();
    hoursElapsed = Math.max(0, Math.ceil((Date.now() - createdAt) / (3600 * 1000)));
  } else if (shipment.expiresInMinutes !== undefined) {
    hoursElapsed = Math.max(
      0,
      Math.round((t3Hours * 60 - shipment.expiresInMinutes) / 60),
    );
  }

  // Chặng 4: Quá mốc T3 chờ Ban Quản Lý thu hồi về kho
  if (hoursElapsed >= t3Hours) {
    return {
      bannerTitle: `Storage limit exceeded (${t3Hours}h+)`,
      badgeText: "Pending retrieval",
      badgeBg: "bg-slate-700",
      badgeTextColor: "text-slate-200",
      timeSubtitle: "Please contact building management",
      themeColor: COLORS.onSurfaceVariant,
      iconName: "lock-closed-outline",
      isOverdue: true,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  // Mốc giờ miễn phí của loại tài khoản này: gói tháng dài hơn cư dân thường
  const freeHours = isVip ? getSubscriberFreeHours(pricing) : t1Hours;

  // Chặng 3: Từ T2 đến T3 - Hạn chót lấy hàng trước khi chuyển kho
  if (hoursElapsed >= t2Hours && hoursElapsed >= freeHours) {
    const hoursLeft = Math.max(1, t3Hours - hoursElapsed);
    const feeText = formatDong(getTierFee(tier2, isVip));
    return {
      bannerTitle: "Final day for pickup",
      badgeText: `Final day · ${feeText}`,
      badgeBg: "bg-rose-500/20",
      badgeTextColor: "text-rose-300",
      timeSubtitle: `${hoursLeft}h left before retrieval · Fee: ${feeText}`,
      themeColor: COLORS.error,
      iconName: "time-outline",
      isOverdue: true,
      isFinalDay: true,
      hoursElapsed,
    };
  }

  // Chặng 2: Từ T1 đến T2 - Quá hạn lưu kho bước 1 phát sinh phí
  if (hoursElapsed >= t1Hours && hoursElapsed >= freeHours) {
    const overdueHours = Math.max(1, hoursElapsed - freeHours);
    const feeText = formatDong(getTierFee(tier1, isVip));
    return {
      bannerTitle: "Storage fee applied",
      badgeText: `Overdue · ${feeText}`,
      badgeBg: "bg-amber-500/20",
      badgeTextColor: "text-amber-300",
      timeSubtitle: `${overdueHours}h overdue · Pickup fee: ${feeText}`,
      themeColor: COLORS.warning,
      iconName: "alert-circle-outline",
      isOverdue: true,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  // Chặng 1: thời gian lưu kho miễn phí, thường 12 giờ và 24 giờ với gói tháng
  const hoursRemaining = Math.max(1, freeHours - hoursElapsed);
  const freeFee = isVip ? freeTier.subscriberFee : freeTier.retailFee;
  const freeFeeText = formatDong(freeFee);
  if (isVip) {
    return {
      bannerTitle: "Ready for pickup",
      badgeText: freeFee === 0 ? "Member · Free" : `Member · ${freeFeeText}`,
      badgeBg: "bg-emerald-500/20",
      badgeTextColor: "text-emerald-300",
      timeSubtitle: `Free pickup · ${hoursRemaining}h of free storage left`,
      themeColor: COLORS.success,
      iconName: "checkmark-circle-outline",
      isOverdue: false,
      isFinalDay: false,
      hoursElapsed,
    };
  }

  return {
    bannerTitle: "Ready for pickup",
    badgeText: freeFee === 0 ? "Free pickup" : `${freeFeeText} / pickup`,
    badgeBg: "bg-white/15",
    badgeTextColor: "text-slate-200",
    timeSubtitle:
      freeFee === 0
        ? `${hoursRemaining}h of free storage left`
        : `${freeFeeText} fee · ${hoursRemaining}h before extra fee`,
    themeColor: COLORS.outline,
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

// Kiểm tra kiện hàng đã bị Ban Quản Lý thu hồi về kho
export const isShipmentReturned = (s: ShipmentItem): boolean => s.status === "RETURNED";

// Kiện bị thu hồi sau khi hết hạn lưu kho; kiện thu hồi cũ chưa có thời điểm thu hồi được coi là đã hết hạn nếu có hạn lưu
export const wasExpiredBeforeReturn = (s: ShipmentItem): boolean => {
  if (!isShipmentReturned(s) || !s.expiredAt) return false;
  if (!s.returnedAt) return true;
  return new Date(s.expiredAt).getTime() <= new Date(s.returnedAt).getTime();
};

// Kiểm tra kiện hàng có thể mở tủ để nhận: còn chờ lấy hoặc đã quá hạn lưu kho
export const canUnlockShipment = (s: ShipmentItem): boolean =>
  isShipmentReady(s) || isShipmentOverdue(s);

// Phân nhóm danh sách bưu kiện thành ba nhóm trạng thái tương ứng
export const groupShipments = (items: ShipmentItem[]): ShipmentGroups => ({
  ready: items.filter(isShipmentReady),
  overdue: items.filter(isShipmentOverdue),
  delivered: items.filter(isShipmentDelivered),
});
