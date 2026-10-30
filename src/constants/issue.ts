import type { IssueCategory } from "@/types/issue.interface";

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
