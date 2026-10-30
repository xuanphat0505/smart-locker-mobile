import type { ShipmentItem } from "@/store/useLockerStore";

// Số phút chênh lệch tối đa của thời gian còn lại mà vẫn coi là không đổi, giao diện chỉ hiển thị theo giờ nên sai lệch này không nhìn thấy được
const EXPIRES_TOLERANCE_MINUTES = 30;

// So sánh hai kiện hàng: mọi trường phải bằng nhau, riêng thời gian còn lại chỉ cần gần bằng vì nó tự đổi theo đồng hồ mỗi lần tải
function isSameShipment(a: ShipmentItem, b: ShipmentItem): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<
    keyof ShipmentItem
  >;

  for (const key of keys) {
    if (key === "expiresInMinutes") {
      const diff = Math.abs((a[key] ?? 0) - (b[key] ?? 0));
      if (diff >= EXPIRES_TOLERANCE_MINUTES) return false;
      continue;
    }
    if (a[key] !== b[key]) return false;
  }
  return true;
}

// Hai danh sách kiện coi như giống nhau khi cùng độ dài và từng kiện giống nhau theo đúng thứ tự
export function isSameShipmentList(
  current: ShipmentItem[],
  next: ShipmentItem[],
): boolean {
  if (current.length !== next.length) return false;
  return current.every((item, index) => isSameShipment(item, next[index]));
}
