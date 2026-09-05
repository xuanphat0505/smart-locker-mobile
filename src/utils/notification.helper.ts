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
