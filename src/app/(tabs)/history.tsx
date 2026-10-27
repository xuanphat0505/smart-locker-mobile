import React, { useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ShipmentItem } from "@/store/useLockerStore";
import { useShipments } from "@/hooks/useShipments";
import { COLORS, SHADOW } from "@/constants/theme";

interface HistoryEvent {
  id: string;
  time: string;
  statusText: string;
  statusColor: string;
  dotColor: string;
  title: string;
  details?: string;
  shipmentId?: string;
}

interface HistoryDayGroup {
  id: string;
  day: string;
  month: string;
  events: HistoryEvent[];
}

const MONTH_NAMES = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

// Dữ liệu mẫu demo dự phòng theo phong cách tiếng Anh quốc tế Citibox
const DEMO_HISTORY_GROUPS: HistoryDayGroup[] = [
  {
    id: "demo-04-09",
    day: "04",
    month: "SEP",
    events: [
      {
        id: "demo-04-1",
        time: "15:50",
        statusText: "Picked Up",
        statusColor: "text-emerald-600",
        dotColor: "bg-emerald-500",
        title: "Shopee Xpress · SPX-458725",
        details: "Locker #13 · Size M",
      },
      {
        id: "demo-04-2",
        time: "15:47",
        statusText: "Deposited",
        statusColor: "text-amber-600",
        dotColor: "bg-amber-500",
        title: "Shopee Xpress · SPX-458725",
        details: "Locker #13 · Ground Floor Lobby",
      },
      {
        id: "demo-04-3",
        time: "15:42",
        statusText: "Picked Up",
        statusColor: "text-emerald-600",
        dotColor: "bg-emerald-500",
        title: "Lazada Express · LEX-881290",
        details: "Locker #01 · Size S",
      },
      {
        id: "demo-04-4",
        time: "10:25",
        statusText: "Picked Up",
        statusColor: "text-emerald-600",
        dotColor: "bg-emerald-500",
        title: "Shopee Xpress · SPX-992144",
        details: "Locker #15 · Size L",
      },
      {
        id: "demo-04-5",
        time: "10:12",
        statusText: "Deposited",
        statusColor: "text-amber-600",
        dotColor: "bg-amber-500",
        title: "Shopee Xpress · SPX-992144",
        details: "Locker #15 · Ground Floor Lobby",
      },
      {
        id: "demo-04-6",
        time: "10:04",
        statusText: "Deposited",
        statusColor: "text-amber-600",
        dotColor: "bg-amber-500",
        title: "Lazada Express · LEX-881290",
        details: "Locker #01 · Ground Floor Lobby",
      },
    ],
  },
  {
    id: "demo-03-09",
    day: "03",
    month: "SEP",
    events: [
      {
        id: "demo-03-1",
        time: "14:20",
        statusText: "In Transit",
        statusColor: "text-slate-600",
        dotColor: "bg-slate-600",
        title: "Shopee Xpress · SPX-458725",
        details: "Driver delivering to Locker Station",
      },
      {
        id: "demo-03-2",
        time: "09:15",
        statusText: "Sorting Hub",
        statusColor: "text-slate-500",
        dotColor: "bg-slate-400",
        title: "Tan Binh Hub → Thu Duc Center",
        details: "Package dispatched from sorting facility",
      },
    ],
  },
  {
    id: "demo-02-09",
    day: "02",
    month: "SEP",
    events: [
      {
        id: "demo-02-1",
        time: "09:05",
        statusText: "Order Placed",
        statusColor: "text-slate-500",
        dotColor: "bg-slate-400",
        title: "Shopee Xpress · SPX-458725",
        details: "Sender has handed over package to carrier",
      },
    ],
  },
];

// Chuyển đổi danh sách bưu kiện từ API sang cấu trúc dòng thời gian nhóm theo ngày
const convertShipmentsToHistory = (items: ShipmentItem[]): HistoryDayGroup[] => {
  const allEvents: { date: Date; event: HistoryEvent }[] = [];

  items.forEach((item) => {
    if (item.pickedUpAt) {
      const pickedDate = new Date(item.pickedUpAt);
      if (!isNaN(pickedDate.getTime())) {
        const hours = String(pickedDate.getHours()).padStart(2, "0");
        const minutes = String(pickedDate.getMinutes()).padStart(2, "0");
        allEvents.push({
          date: pickedDate,
          event: {
            id: `pickup-${item.id}`,
            time: `${hours}:${minutes}`,
            statusText: "Picked Up",
            statusColor: "text-emerald-600",
            dotColor: "bg-emerald-500",
            title: `${item.carrier || "Parcel"} · ${item.trackingCode}`,
            details: `Locker #${item.lockerCode} · Size ${item.lockerSize}`,
            shipmentId: item.id,
          },
        });
      }
    }

    if (item.createdAt) {
      const dropDate = new Date(item.createdAt);
      if (!isNaN(dropDate.getTime())) {
        const hours = String(dropDate.getHours()).padStart(2, "0");
        const minutes = String(dropDate.getMinutes()).padStart(2, "0");
        allEvents.push({
          date: dropDate,
          event: {
            id: `drop-${item.id}`,
            time: `${hours}:${minutes}`,
            statusText: "Deposited",
            statusColor: "text-amber-600",
            dotColor: "bg-amber-500",
            title: `${item.carrier || "Parcel"} · ${item.trackingCode}`,
            details: `Locker #${item.lockerCode} · ${item.buildingName}`,
            shipmentId: item.id,
          },
        });
      }
    }
  });

  if (allEvents.length === 0) {
    return [];
  }

  allEvents.sort((a, b) => b.date.getTime() - a.date.getTime());

  const groupMap = new Map<
    string,
    { day: string; month: string; events: HistoryEvent[] }
  >();

  allEvents.forEach(({ date, event }) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = MONTH_NAMES[date.getMonth()] || "SEP";
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

    if (!groupMap.has(key)) {
      groupMap.set(key, { day, month, events: [] });
    }
    groupMap.get(key)!.events.push(event);
  });

  return Array.from(groupMap.entries()).map(([key, value]) => ({
    id: key,
    day: value.day,
    month: value.month,
    events: value.events,
  }));
};

// Một nhóm ngày trong dòng thời gian, bọc memo để chỉ dựng lại khi dữ liệu nhóm đổi
const HistoryDayGroupRow = React.memo(function HistoryDayGroupRow({
  group,
  onSelectShipment,
}: {
  group: HistoryDayGroup;
  onSelectShipment: (id?: string) => void;
}) {
  return (
    <View className="flex-row mb-6">
      {/* Cột mốc ngày tháng bên trái */}
      <View className="w-12 items-center pt-1 mr-3 shrink-0">
        <Text className="text-[20px] font-hanken-extrabold text-slate-900 leading-tight">
          {group.day}
        </Text>
        <Text className="text-[11px] font-geist-bold text-slate-400 uppercase mt-0.5">
          {group.month}
        </Text>
      </View>

      {/* Hộp nội dung sự kiện bên phải với thanh timeline kết nối các đơn hàng trong ngày */}
      <View
        className="flex-1 bg-white rounded-[24px] p-4 border border-slate-100/90"
        style={SHADOW.card}
      >
        {group.events.map((event, eventIndex) => {
          const isLast = eventIndex === group.events.length - 1;

          return (
            <View key={event.id} className="flex-row items-stretch">
              {/* Cột thanh timeline dọc kết nối các sự kiện trong ngày */}
              <View className="items-center mr-3 w-4 shrink-0">
                {/* Nút mốc trạng thái */}
                <View className="w-3.5 h-3.5 rounded-full items-center justify-center mt-1 bg-slate-50 border border-slate-200">
                  <View
                    className={`w-2 h-2 rounded-full ${event.dotColor}`}
                  />
                </View>

                {/* Thanh kẻ dọc liên kết đến sự kiện tiếp theo */}
                {!isLast && (
                  <View className="w-[1.5px] bg-slate-200 flex-1 my-1" />
                )}
              </View>

              {/* Nội dung chi tiết của sự kiện */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onSelectShipment(event.shipmentId)}
                className={`flex-1 ${!isLast ? "pb-4" : ""}`}
              >
                <View className="flex-row items-center justify-between mb-0.5">
                  <Text className="text-[11px] font-geist-medium text-slate-400">
                    {event.time}
                  </Text>
                  <Text
                    className={`text-[11px] font-geist-bold uppercase tracking-wide ${event.statusColor}`}
                  >
                    {event.statusText}
                  </Text>
                </View>
                <Text
                  className="text-[14px] font-hanken-extrabold text-slate-900"
                  numberOfLines={1}
                >
                  {event.title}
                </Text>
                {event.details && (
                  <Text
                    className="text-[12px] font-hanken text-slate-500 mt-0.5"
                    numberOfLines={1}
                  >
                    {event.details}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
});

// Màn hình nhật ký lịch sử thiết kế chuẩn phong cách Citibox trên nền sáng
export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shipments, refreshing, onRefresh } = useShipments();

  // Chuyển đổi dữ liệu đơn hàng thực tế sang các mốc timeline
  const historyGroups = useMemo(() => {
    const derived = convertShipmentsToHistory(shipments);
    if (derived.length > 0) return derived;
    return DEMO_HISTORY_GROUPS;
  }, [shipments]);

  // Giữ danh sách kiện mới nhất trong ref để hàm chọn kiện không đổi qua các lần render
  const shipmentsRef = useRef(shipments);
  shipmentsRef.current = shipments;

  // Điều hướng xem chi tiết bưu kiện kèm phản hồi rung xúc giác
  const handleSelectShipment = useCallback(
    (id?: string) => {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      const list = shipmentsRef.current;
      const target = (id ? list.find((s) => s.id === id) : null) || list[0];
      if (target) {
        router.push({
          pathname: "/shipment/[id]",
          params: { id: target.id },
        });
      }
    },
    [router],
  );

  // Dựng một nhóm ngày
  const renderGroup = useCallback(
    ({ item }: { item: HistoryDayGroup }) => (
      <HistoryDayGroupRow group={item} onSelectShipment={handleSelectShipment} />
    ),
    [handleSelectShipment],
  );

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header: Tiêu đề + Phụ đề + Nút Làm mới */}
      <View className="flex-row justify-between items-center px-5 mb-5">
        <View>
          <Text className="text-[26px] font-hanken-extrabold text-slate-900 tracking-tight mb-0.5">
            History
          </Text>
          <Text className="text-[13px] font-hanken text-slate-500">
            Locker activity & collection log
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onRefresh}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200 shadow-sm"
        >
          <Ionicons name="refresh-outline" size={18} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {/* Dòng thời gian nhóm theo ngày tháng, chỉ dựng những nhóm đang hiển thị */}
      <FlatList
        data={historyGroups}
        keyExtractor={(group) => group.id}
        renderItem={renderGroup}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-3 border border-slate-200">
              <Ionicons name="time-outline" size={28} color={COLORS.primary} />
            </View>
            <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-1 text-center">
              No History Yet
            </Text>
            <Text className="text-[13px] font-hanken text-slate-500 text-center max-w-[260px]">
              Your parcel pickup and locker drop-off activity will be recorded here automatically.
            </Text>
          </View>
        }
      />
    </View>
  );
}
