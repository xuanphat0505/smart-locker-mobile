import type { IssueCategory, IssueStatus } from "@/types/issue.interface";

// Giới hạn ảnh đính kèm và độ dài nội dung phiếu, khớp với ràng buộc của máy chủ
export const ISSUE_MAX_IMAGES = 3;
export const ISSUE_MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ISSUE_TITLE_MIN = 5;
export const ISSUE_TITLE_MAX = 120;
export const ISSUE_DESCRIPTION_MIN = 10;
export const ISSUE_DESCRIPTION_MAX = 2000;

// Danh sách nhóm vấn đề cư dân có thể chọn khi báo lỗi
export const ISSUE_CATEGORIES: readonly {
  id: IssueCategory;
  label: string;
}[] = [
  { id: "LOCKER", label: "Locker" },
  { id: "OTP", label: "OTP / PIN" },
  { id: "PARCEL", label: "Parcel" },
  { id: "APP", label: "App" },
];

// Số phiếu tải mỗi trang trong danh sách "phiếu của tôi"
export const ISSUE_PAGE_SIZE = 15;

// Nhãn và màu hiển thị của từng trạng thái xử lý phiếu
export const ISSUE_STATUS_META: Record<
  IssueStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  PENDING: { label: "Pending", bg: "#F1F5F9", text: "#475569", dot: "#94A3B8" },
  IN_PROGRESS: { label: "In progress", bg: "#EFF6FF", text: "#2563EB", dot: "#2F69FE" },
  ESCALATED: { label: "Escalated", bg: "#FEF3C7", text: "#D97706", dot: "#F59E0B" },
  RESOLVED: { label: "Resolved", bg: "#F0FDF4", text: "#16A34A", dot: "#10B981" },
  CLOSED: { label: "Closed", bg: "#F1F5F9", text: "#64748B", dot: "#CBD5E1" },
};

// Các tab lọc trạng thái trên màn hình danh sách, ALL nghĩa là không lọc
export const ISSUE_FILTERS: readonly {
  id: IssueStatus | "ALL";
  label: string;
}[] = [
  { id: "ALL", label: "All" },
  { id: "PENDING", label: "Pending" },
  { id: "IN_PROGRESS", label: "In progress" },
  { id: "RESOLVED", label: "Resolved" },
];

// Tra nhãn hiển thị của nhóm vấn đề, rơi về mã gốc khi không khớp
export const getIssueCategoryLabel = (category: IssueCategory): string =>
  ISSUE_CATEGORIES.find((item) => item.id === category)?.label ?? category;
