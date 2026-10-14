import { COLORS } from "@/constants";

// Chọn nhãn danh mục và màu sắc tương ứng theo phong cách Hallmark
export const getCategoryBadge = (category: string) => {
  switch (category) {
    case "PACKAGE":
      return {
        label: "BƯU KIỆN",
        bg: "bg-primary/10",
        border: "border-primary/30",
        text: "text-primary",
        icon: "cube-outline" as const,
      };
    case "ACCOUNT":
      return {
        label: "TÀI KHOẢN",
        bg: "bg-success/10",
        border: "border-success/30",
        text: "text-success",
        icon: "person-circle-outline" as const,
      };
    case "HARDWARE":
      return {
        label: "PHẦN CỨNG",
        bg: "bg-error/10",
        border: "border-error/30",
        text: "text-error",
        icon: "hardware-chip-outline" as const,
      };
    case "SYSTEM":
    default:
      return {
        label: "HỆ THỐNG",
        bg: "bg-info/10",
        border: "border-info/30",
        text: "text-info",
        icon: "megaphone-outline" as const,
      };
  }
};

// Lấy thông tin hiển thị huy hiệu trạng thái tài khoản cư dân
export const getApprovalBadgeConfig = (status?: string) => {
  switch (status) {
    case "PENDING":
      return {
        label: "Chờ BQL phê duyệt",
        icon: "time-outline" as const,
        color: COLORS.warning,
        bgColor: "bg-warning/12",
        borderColor: "border-warning/30",
        textColor: "text-warning",
      };
    case "REJECTED":
      return {
        label: "Từ chối phê duyệt",
        icon: "close-circle" as const,
        color: COLORS.error,
        bgColor: "bg-error/12",
        borderColor: "border-error/30",
        textColor: "text-error",
      };
    case "SUSPENDED":
      return {
        label: "Tài khoản bị tạm khóa",
        icon: "ban" as const,
        color: COLORS.error,
        bgColor: "bg-error/12",
        borderColor: "border-error/30",
        textColor: "text-error",
      };
    case "ACTIVE":
    default:
      return {
        label: "Cư dân chính thức",
        icon: "checkmark-circle" as const,
        color: COLORS.success,
        bgColor: "bg-success/12",
        borderColor: "border-success/30",
        textColor: "text-success",
      };
  }
};

// Nhãn tiếng Anh hiển thị trên màn hình hồ sơ cho trạng thái xác thực tài khoản
export const getApprovalLabel = (status?: string) => {
  switch (status) {
    case "PENDING":
      return "Pending Approval";
    case "REJECTED":
      return "Approval Rejected";
    case "SUSPENDED":
      return "Account Suspended";
    case "ACTIVE":
    default:
      return "Verified Resident";
  }
};

// Lấy cấu hình nhãn và màu sắc hiển thị cho trạng thái trạm tủ
export const getLockerStatusConfig = (status?: string) => {
  switch (status) {
    case "ONLINE":
      return {
        dotColor: "bg-success",
        textColor: "text-success",
      };
    case "MAINTENANCE":
      return {
        dotColor: "bg-warning",
        textColor: "text-warning",
      };
    case "OFFLINE":
      return {
        dotColor: "bg-error",
        textColor: "text-error",
      };
    default:
      return {
        dotColor: "bg-on-surface-subtle", 
        textColor: "text-on-surface-subtle",
      };
  }
};