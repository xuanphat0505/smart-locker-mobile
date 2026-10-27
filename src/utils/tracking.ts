import { CARRIER_REGISTRY, type CarrierRule } from "@/constants/carriers";

// Kết quả nhận diện mã vận đơn từ chuỗi quét được; hãng chỉ có khi nhận ra được duy nhất một hãng
export interface TrackingParseResult {
  trackingId: string;
  carrierId?: string;
  carrierName?: string;
}

// Các ký tự phân cách thường gặp khi mã QR gộp nhiều thông tin hoặc là đường dẫn
const TOKEN_SEPARATORS = /[\s|,;:?&=/]+/;

// Mã vận đơn chung: chữ hoa, số và dấu gạch, dài 8 đến 30 ký tự và có ít nhất một chữ số
const GENERIC_TRACKING_PATTERN = /^(?=.*\d)[A-Z0-9-]{8,30}$/;

// Gợi ý hãng từ mẫu đã đăng ký; không gợi ý khi không hãng nào hoặc nhiều hãng cùng khớp để tránh gán nhầm
const detectCarrier = (code: string): CarrierRule | undefined => {
  const matched = CARRIER_REGISTRY.filter((carrier) =>
    carrier.trackingPattern?.test(code),
  );
  return matched.length === 1 ? matched[0] : undefined;
};

// Dựng kết quả nhận diện kèm hãng được gợi ý nếu có
const buildResult = (trackingId: string): TrackingParseResult => {
  const carrier = detectCarrier(trackingId);
  return {
    trackingId,
    carrierId: carrier?.id,
    carrierName: carrier?.name,
  };
};

// Nhận diện mã vận đơn không phụ thuộc hãng: chuỗi liền hợp lệ được nhận luôn, chuỗi gộp nhiều thông tin chỉ nhận đoạn khớp mẫu hãng đã đăng ký
export const parseTrackingCode = (raw: string): TrackingParseResult | null => {
  const upper = raw.trim().toUpperCase();
  if (!upper) return null;

  const compact = upper.replace(/\s+/g, "");
  if (GENERIC_TRACKING_PATTERN.test(compact)) {
    return buildResult(compact);
  }

  for (const token of upper.split(TOKEN_SEPARATORS)) {
    if (token && detectCarrier(token)) {
      return buildResult(token);
    }
  }
  return null;
};
