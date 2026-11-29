import type {
  AssistantParcel,
  AssistantParcelStatus,
  AssistantServerParcel,
} from "@/types/assistant.interface";

// Ngưỡng coi là sắp hết hạn: còn dưới 12 giờ
const EXPIRING_SOON_MS = 12 * 60 * 60 * 1000;

// Định dạng giờ và ngày theo dạng ngắn gọn, ví dụ 14:30 27/11
const formatDeadline = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};

// Suy ra trạng thái hiển thị của thẻ từ trạng thái kiện và hạn lưu kho
const resolveStatus = (
  status: string,
  expiredAt: Date | null,
): AssistantParcelStatus => {
  if (status === "OVERDUE") return "EXPIRING";
  if (status !== "WAITING_FOR_PICKUP") return "WAITING";
  const isSoon =
    expiredAt !== null && expiredAt.getTime() - Date.now() < EXPIRING_SOON_MS;
  return isSoon ? "EXPIRING" : "READY";
};

// Đổi kiện hàng máy chủ gửi xuống thành dữ liệu cho thẻ kiện hàng trong khung chat
export const toAssistantParcel = (
  parcel: AssistantServerParcel,
): AssistantParcel => {
  const expiredAt = parcel.expiredAt ? new Date(parcel.expiredAt) : null;
  const deadline =
    parcel.status === "OVERDUE"
      ? "Overdue"
      : expiredAt
        ? `Pick up before ${formatDeadline(expiredAt)}`
        : "No deadline";

  return {
    id: parcel.id,
    boxLabel: String(parcel.boxNumber).padStart(2, "0"),
    carrier: parcel.carrierName || "Parcel",
    status: resolveStatus(parcel.status, expiredAt),
    detail: parcel.lockerCode ? `${parcel.lockerCode} · ${deadline}` : deadline,
  };
};
