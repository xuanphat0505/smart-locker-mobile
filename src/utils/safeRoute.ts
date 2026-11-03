// Các tiền tố route cư dân được phép mở từ thông báo đẩy
const ALLOWED_ACTION_PREFIXES = [
  "/locker/pickup",
  "/shipment/",
  "/(tabs)",
  "/profile",
];

// Chỉ chấp nhận đường dẫn nội bộ nằm trong danh sách cho phép, chặn URL ngoài hoặc route nhạy cảm
export const isSafeActionUrl = (url: unknown): url is string => {
  if (typeof url !== "string" || !url.startsWith("/") || url.startsWith("//")) {
    return false;
  }
  return ALLOWED_ACTION_PREFIXES.some((prefix) => url.startsWith(prefix));
};
