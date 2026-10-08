// Lấy lời chào phù hợp theo các khung giờ trong ngày
export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Chào buổi sáng,";
  if (hour < 18) return "Chào buổi chiều,";
  return "Chào buổi tối,";
};

// Trích xuất 2 ký tự đầu viết hoa làm avatar
export const getInitials = (name?: string) => {
  if (!name) return "UB";
  const words = name.trim().split(" ");
  if (words.length >= 2) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

// Định dạng khoảng cách hiển thị (mét hoặc kilômét)
export const formatDistance = (meters?: number): string => {
  if (meters === undefined || meters === null) return "";
  if (meters < 1000) {
    return ` (~${Math.round(meters)}m)`;
  }
  return ` (~${(meters / 1000).toFixed(1)}km)`;
};

// Định dạng số tiền theo đơn vị tiền tệ Việt Nam Đồng với dấu phân cách hàng nghìn
export const formatCurrency = (amount?: number | null): string => {
  if (typeof amount !== "number" || isNaN(amount)) return "0 VND";
  return `${amount.toLocaleString("en-US")} VND`;
};

// Định dạng chuỗi ngày giờ ISO thành chuỗi thời gian đầy đủ theo định dạng Giờ:Phút, Ngày/Tháng/Năm
export const formatDateTime = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) {
    return typeof dateInput === "string" ? dateInput : "";
  }

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${hours}:${minutes}, ${day}/${month}/${year}`;
};

// Định dạng chuỗi ngày giờ sang dạng tương đối thân thiện như Hôm nay hoặc Hôm qua kèm giờ phút
export const formatRelativeTime = (
  dateInput?: string | Date | null,
): string => {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) {
    return typeof dateInput === "string" ? dateInput : "";
  }

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return `${hours}:${minutes} · Today`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return `${hours}:${minutes} · Yesterday`;
  }

  return `${hours}:${minutes} · ${day}/${month}`;
};
