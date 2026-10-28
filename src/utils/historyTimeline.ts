import { ShipmentItem } from "@/store/useLockerStore";

export interface HistoryEvent {
  id: string;
  time: string;
  statusText: string;
  statusColor: string;
  dotColor: string;
  title: string;
  details?: string;
  shipmentId?: string;
}

export interface HistoryDayGroup {
  id: string;
  day: string;
  month: string;
  year: string;
  events: HistoryEvent[];
}

interface TimelineStyle {
  statusText: string;
  statusColor: string;
  dotColor: string;
}

const MONTH_NAMES = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

const TIMELINE_STYLES = {
  deposited: {
    statusText: "Deposited",
    statusColor: "text-amber-600",
    dotColor: "bg-amber-500",
  },
  pickedUp: {
    statusText: "Picked Up",
    statusColor: "text-emerald-600",
    dotColor: "bg-emerald-500",
  },
  overdue: {
    statusText: "Overdue",
    statusColor: "text-red-600",
    dotColor: "bg-red-500",
  },
  cancelled: {
    statusText: "Cancelled",
    statusColor: "text-slate-500",
    dotColor: "bg-slate-400",
  },
} satisfies Record<string, TimelineStyle>;

// Chuyển chuỗi thời gian sang Date, trả về null khi thiếu hoặc không hợp lệ
const parseDate = (value?: string): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

// Định dạng giờ phút theo múi giờ của thiết bị
const formatClock = (date: Date): string => {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

// Dựng một mốc timeline của kiện, dòng chi tiết luôn gồm hãng vận chuyển, số ngăn và cỡ ngăn
const buildEvent = (
  kind: keyof typeof TIMELINE_STYLES,
  item: ShipmentItem,
  date: Date,
): { date: Date; event: HistoryEvent } => ({
  date,
  event: {
    ...TIMELINE_STYLES[kind],
    id: `${kind}-${item.id}`,
    time: formatClock(date),
    title: item.trackingCode,
    details: `${item.carrier || "Parcel"} · Locker #${item.lockerCode} · Size ${item.lockerSize}`,
    shipmentId: item.id,
  },
});

// Sinh các mốc thời gian của một kiện theo trạng thái thực tế của vòng đời
const buildShipmentEvents = (item: ShipmentItem) => {
  const events: { date: Date; event: HistoryEvent }[] = [];
  const droppedAt = parseDate(item.droppedOffAt) ?? parseDate(item.createdAt);
  const pickedAt = parseDate(item.pickedUpAt);
  const expiredAt = parseDate(item.expiredAt);

  // Kiện đang chờ cảm biến xác nhận chưa được coi là đã gửi nên không có mốc nào
  if (item.status === "PENDING_DEPOSIT") return events;

  if (item.status === "DEPOSIT_CANCELLED") {
    const cancelledAt = droppedAt ?? parseDate(item.createdAt);
    if (cancelledAt) events.push(buildEvent("cancelled", item, cancelledAt));
    return events;
  }

  if (droppedAt) events.push(buildEvent("deposited", item, droppedAt));
  if (pickedAt) events.push(buildEvent("pickedUp", item, pickedAt));

  // Mốc quá hạn chỉ hiện cho kiện chưa được nhận và đã quá hạn lưu kho
  const isOverdue = item.status === "OVERDUE" || item.status === "RETURNED";
  if (isOverdue && expiredAt) events.push(buildEvent("overdue", item, expiredAt));

  return events;
};

// Chuyển danh sách bưu kiện từ API sang dòng thời gian nhóm theo ngày, mới nhất lên đầu
export const convertShipmentsToHistory = (items: ShipmentItem[]): HistoryDayGroup[] => {
  const allEvents = items.flatMap(buildShipmentEvents);
  allEvents.sort((a, b) => b.date.getTime() - a.date.getTime());

  const groupMap = new Map<string, HistoryDayGroup>();

  allEvents.forEach(({ date, event }) => {
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

    if (!groupMap.has(key)) {
      groupMap.set(key, {
        id: key,
        day: String(date.getDate()).padStart(2, "0"),
        month: MONTH_NAMES[date.getMonth()],
        year: String(date.getFullYear()),
        events: [],
      });
    }
    groupMap.get(key)!.events.push(event);
  });

  return Array.from(groupMap.values());
};
