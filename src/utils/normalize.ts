import { UserRole } from "@/types";

// Chuyển đổi role string từ server (chữ thường hoặc chữ hoa) sang UserRole chuẩn
export const normalizeRole = (roleStr: string): UserRole => {
  const upper = roleStr.toUpperCase();
  if (upper === "SHIPPER") return "SHIPPER";
  if (upper === "ADMIN") return "ADMIN";
  if (upper === "BQL") return "BQL";
  return "RESIDENT";
};
