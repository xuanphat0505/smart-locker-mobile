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

const MS_PER_DAY = 24 * 3600 * 1000;

// Kiểm tra hai thời điểm có cùng ngày dương lịch theo múi giờ thiết bị hay không
export const isSameDay = (a: Date, b: Date): boolean =>
  a.getDate() === b.getDate() &&
  a.getMonth() === b.getMonth() &&
  a.getFullYear() === b.getFullYear();

// Chuyển giá trị ngày giờ thành Date hợp lệ, trả về null khi thiếu hoặc không hợp lệ
export const toValidDate = (dateInput?: string | Date | null): Date | null => {
  if (!dateInput) return null;
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return isNaN(date.getTime()) ? null : date;
};

// Định dạng giờ và phút theo múi giờ của thiết bị, dạng HH:mm
export const formatClock = (date: Date): string => {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

// Định dạng ngày tháng năm dạng DD/MM/YYYY, trả về N/A khi thiếu hoặc không hợp lệ
export const formatDate = (dateInput?: string | Date | null): string => {
  const date = toValidDate(dateInput);
  if (!date) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
};

// Tính số ngày còn lại tính tròn lên đến mốc thời gian, không âm và bằng 0 khi thiếu mốc
export const getDaysRemaining = (dateInput?: string | null): number => {
  if (!dateInput) return 0;
  const diffMs = new Date(dateInput).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / MS_PER_DAY));
};

// Định dạng chuỗi ngày giờ ISO thành chuỗi thời gian đầy đủ theo định dạng Giờ:Phút, Ngày/Tháng/Năm
export const formatDateTime = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "";
  const date = toValidDate(dateInput);
  if (!date) return typeof dateInput === "string" ? dateInput : "";

  return `${formatClock(date)}, ${formatDate(date)}`;
};

// Nhãn ngày cho đường phân cách trong hội thoại: Today, Yesterday hoặc DD/MM/YYYY
export const formatDayLabel = (dateInput?: string | Date | null): string => {
  const date = toValidDate(dateInput);
  if (!date) return "";

  const now = new Date();
  if (isSameDay(date, now)) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return "Yesterday";

  return formatDate(date);
};

// Định dạng chuỗi ngày giờ sang dạng tương đối thân thiện như Hôm nay hoặc Hôm qua kèm giờ phút
export const formatRelativeTime = (
  dateInput?: string | Date | null,
): string => {
  if (!dateInput) return "";
  const date = toValidDate(dateInput);
  if (!date) return typeof dateInput === "string" ? dateInput : "";

  const clock = formatClock(date);
  const now = new Date();
  if (isSameDay(date, now)) {
    return `${clock} · Today`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return `${clock} · Yesterday`;
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${clock} · ${day}/${month}`;
};
