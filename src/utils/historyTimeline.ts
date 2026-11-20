import { ShipmentItem } from "@/store/useLockerStore";
import { formatClock, toValidDate } from "@/utils/format";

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
  returned: {
    statusText: "Returned",
    statusColor: "text-purple-600",
    dotColor: "bg-purple-500",
  },
  cancelled: {
    statusText: "Cancelled",
    statusColor: "text-slate-500",
    dotColor: "bg-slate-400",
  },
} satisfies Record<string, TimelineStyle>;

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
  const droppedAt = toValidDate(item.droppedOffAt) ?? toValidDate(item.createdAt);
  const pickedAt = toValidDate(item.pickedUpAt);
  const expiredAt = toValidDate(item.expiredAt);

  // Kiện đang chờ cảm biến xác nhận chưa được coi là đã gửi nên không có mốc nào
  if (item.status === "PENDING_DEPOSIT") return events;

  if (item.status === "DEPOSIT_CANCELLED") {
    const cancelledAt = droppedAt ?? toValidDate(item.createdAt);
    if (cancelledAt) events.push(buildEvent("cancelled", item, cancelledAt));
    return events;
  }

  if (droppedAt) events.push(buildEvent("deposited", item, droppedAt));
  if (pickedAt) events.push(buildEvent("pickedUp", item, pickedAt));

  // Mốc thu hồi chỉ có khi server đã ghi nhận thời điểm Ban Quản Lý thu hồi kiện về kho
  const returnedAt = item.status === "RETURNED" ? toValidDate(item.returnedAt) : null;
  if (returnedAt) events.push(buildEvent("returned", item, returnedAt));

  // Mốc quá hạn hiện cho kiện đang quá hạn, hoặc kiện đã thu hồi sau khi hết hạn lưu kho
  // (kiện thu hồi cũ chưa có thời điểm thu hồi được giữ nguyên cách hiển thị trước đây)
  const wasOverdueBeforeReturn =
    item.status === "RETURNED" && (!returnedAt || (!!expiredAt && expiredAt <= returnedAt));
  const isOverdue = item.status === "OVERDUE" || wasOverdueBeforeReturn;
  if (isOverdue && expiredAt) events.push(buildEvent("overdue", item, expiredAt));

  return events;
};

type DatedEvent = { date: Date; event: HistoryEvent };

// Khóa ngày dạng năm-tháng-ngày để so sánh và gom nhóm theo ngày
const getDayKey = (date: Date): string =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

// Nhãn ngày ngắn như "22 Oct", dùng để chú thích mốc nằm ở ngày khác với nhóm đang hiển thị
const formatShortDate = (date: Date): string => {
  const month = MONTH_NAMES[date.getMonth()];
  return `${date.getDate()} ${month[0]}${month.slice(1).toLowerCase()}`;
};

// Mốc cũ hơn ngày của nhóm được kèm ngày để người xem biết nó diễn ra trước đó
const labelEventTime = ({ date, event }: DatedEvent, groupDate: Date): HistoryEvent =>
  getDayKey(date) === getDayKey(groupDate)
    ? event
    : { ...event, time: `${formatShortDate(date)} · ${event.time}` };

// Chuyển danh sách bưu kiện từ API sang dòng thời gian: mỗi đơn nằm trọn một khối dưới ngày của mốc mới nhất,
// các mốc cũ hơn của đơn đó (ví dụ gửi hôm trước) được kèm ngày để vòng đời hiện liền mạch
export const convertShipmentsToHistory = (items: ShipmentItem[]): HistoryDayGroup[] => {
  const shipmentEvents = items
    .map((item) =>
      buildShipmentEvents(item).sort((a, b) => b.date.getTime() - a.date.getTime()),
    )
    .filter((events) => events.length > 0)
    .sort((a, b) => b[0].date.getTime() - a[0].date.getTime());

  const groupMap = new Map<string, HistoryDayGroup>();

  shipmentEvents.forEach((events) => {
    const latestDate = events[0].date;
    const key = getDayKey(latestDate);

    if (!groupMap.has(key)) {
      groupMap.set(key, {
        id: key,
        day: String(latestDate.getDate()).padStart(2, "0"),
        month: MONTH_NAMES[latestDate.getMonth()],
        year: String(latestDate.getFullYear()),
        events: [],
      });
    }
    groupMap.get(key)!.events.push(...events.map((e) => labelEventTime(e, latestDate)));
  });

  return Array.from(groupMap.values());
};
