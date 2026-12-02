import { UserRole } from "@/types";

// Chuyển đổi role string từ server (chữ thường hoặc chữ hoa) sang UserRole chuẩn
export const normalizeRole = (roleStr: string): UserRole => {
  const upper = roleStr.toUpperCase();
  if (upper === "SHIPPER") return "SHIPPER";
  if (upper === "ADMIN") return "ADMIN";
  if (upper === "BQL") return "BQL";
  return "RESIDENT";
};

// Kết quả phân tích mã QR của trạm tủ gồm mã trạm và mã xác thực đi kèm nếu có
export interface ParsedLockerQr {
  stationCode: string;
  token?: string;
}

// Lấy mã trạm tủ từ giá trị nhập hoặc quét, bỏ phần mã xác thực sau dấu hai chấm và viết hoa
export const normalizeLockerCode = (code: string): string =>
  code.split(":")[0].trim().toUpperCase();

// Thông báo khi cư dân quét QR cố định thay vì QR động trên màn hình trạm tủ
export const DYNAMIC_QR_REQUIRED_MESSAGE =
  "This is a static locker code. To pick up a parcel, scan the QR code shown on the locker screen (tap the screen to refresh it).";

// Phân tích nội dung QR của trạm tủ theo các dạng "MÃ:TOKEN", liên kết smartlocker:// hoặc mã trần
// Khi truyền fallbackStation, nội dung không phải mã trạm (không bắt đầu bằng LK-) sẽ dùng trạm dự phòng đó
export const parseLockerQr = (
  rawData: string,
  fallbackStation?: string,
): ParsedLockerQr => {
  const trimmed = rawData.trim();

  if (trimmed.includes(":")) {
    const parts = trimmed.split(":");
    return {
      stationCode: parts[0].trim().toUpperCase(),
      token: parts[1]?.trim().toUpperCase(),
    };
  }

  if (trimmed.startsWith("smartlocker://")) {
    try {
      const url = new URL(trimmed);
      const pathParts = url.pathname.replace(/^\//, "").split("/");
      return {
        stationCode: pathParts[pathParts.length - 1]?.toUpperCase() || fallbackStation || "",
        token: url.searchParams.get("token")?.toUpperCase() || undefined,
      };
    } catch {
      return { stationCode: trimmed.toUpperCase() };
    }
  }

  const isUnrecognized = fallbackStation !== undefined && !trimmed.startsWith("LK-");
  return { stationCode: isUnrecognized ? fallbackStation : trimmed.toUpperCase() };
};
