import type { ShipmentItem } from "@/store/useLockerStore";

// Định dạng hạn lấy hàng thành ngày giờ ngắn gọn, trả về rỗng nếu thiếu hoặc không hợp lệ
function formatPickupDeadline(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Chỉ cho chia sẻ mã nhận hàng khi kiện còn nằm trong tủ và đã có mã OTP
export function canSharePickupCode(shipment: ShipmentItem): boolean {
  const isWaiting =
    shipment.status === "ready" ||
    shipment.status === "WAITING_FOR_PICKUP" ||
    shipment.status === "overdue" ||
    shipment.status === "OVERDUE";
  return isWaiting && Boolean(shipment.otpCode);
}

// Soạn nội dung gửi cho người đại diện: mã OTP, vị trí tủ, số ngăn và hạn lấy hàng
export function buildPickupShareMessage(shipment: ShipmentItem): string {
  const deadline = formatPickupDeadline(shipment.expiredAt);
  const station = shipment.stationCode
    ? `${shipment.buildingName} (${shipment.stationCode})`
    : shipment.buildingName;

  return [
    `Smart Locker pickup code: ${shipment.otpCode}`,
    `Locker: ${station}`,
    `Box: #${shipment.lockerCode}`,
    deadline ? `Pick up before: ${deadline}` : "",
    "Enter this code on the locker keypad to collect the parcel.",
  ]
    .filter(Boolean)
    .join("\n");
}
