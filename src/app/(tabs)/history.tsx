import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

// Dữ liệu mẫu dự phòng khi chưa có dữ liệu giao dịch thực tế từ backend
const DEMO_HISTORY_GROUPS: HistoryDayGroup[] = [
  {
    id: "demo-04-09",
    day: "04",
    month: "TH9",
    events: [
      {
        id: "demo-04-1",
        time: "10:25",
        statusText: "Đã lấy bưu phẩm",
        statusColor: "text-success",
        dotColor: "bg-success",
        title: "Shopee Express · SPX-458725",
        details: "Ngăn #15 · Cỡ L",
      },
      {
        id: "demo-04-2",
        time: "10:12",
        statusText: "Đã gửi vào tủ",
        statusColor: "text-primary",
        dotColor: "bg-primary",
        title: "Shopee Express · SPX-458725",
        details: "Ngăn #15 · Cỡ L",
      },
      {
        id: "demo-04-3",
        time: "08:30",
        statusText: "Đến trạm tủ",
        statusColor: "text-accent",
        dotColor: "bg-accent",
        title: "Shopee Express · SPX-458725",
        details: "Trạm Tủ Sảnh Trệt Tecco Linh Đông",
      },
    ],
  },
  {
    id: "demo-03-09",
    day: "03",
    month: "TH9",
    events: [
      {
        id: "demo-03-1",
        time: "14:20",
        statusText: "Đang giao đến trạm tủ",
        statusColor: "text-primary",
        dotColor: "bg-primary",
        title: "Shopee Express · SPX-458725",
        details: "Trạm Tủ Sảnh Trệt Tecco Linh Đông",
      },
      {
        id: "demo-03-2",
        time: "09:15",
        statusText: "Rời kho phân loại",
        statusColor: "text-on-surface-variant",
        dotColor: "bg-on-surface-subtle",
        title: "Kho Tân Bình → TP. Thủ Đức",
        details: "Tài xế đang vận chuyển",
      },
    ],
  },
  {
    id: "demo-02-09",
    day: "02",
    month: "TH9",
    events: [
      {
        id: "demo-02-1",
        time: "09:05",
        statusText: "Đơn hàng được tạo",
        statusColor: "text-on-surface-variant",
        dotColor: "bg-on-surface-subtle",
        title: "Shopee Express · SPX-458725",
        details: "Người gửi đã bàn giao bưu kiện cho đơn vị vận chuyển",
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
            statusText: "Đã lấy bưu phẩm",
            statusColor: "text-success",
            dotColor: "bg-success",
            title: `${item.carrier || "Bưu phẩm"} · ${item.trackingCode}`,
            details: `Ngăn #${item.lockerCode} · Cỡ ${item.lockerSize}`,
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
            statusText: "Đã gửi vào tủ",
            statusColor: "text-primary",
            dotColor: "bg-primary",
            title: `${item.carrier || "Bưu phẩm"} · ${item.trackingCode}`,
            details: `Ngăn #${item.lockerCode} · ${item.buildingName}`,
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
    const month = `TH${date.getMonth() + 1}`;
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

// Màn hình nhật ký lịch sử kết nối API backend với thanh timeline tương tác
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

  // Điều hướng xem chi tiết bưu kiện kèm phản hồi rung xúc giác
  const handleSelectShipment = (id?: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const target =
      (id ? shipments.find((s) => s.id === id) : null) || shipments[0];
    if (target) {
      router.push({
        pathname: "/shipment/[id]",
        params: { id: target.id },
      });
    }
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header đỉnh: Tiêu đề + Phụ đề + Nút lọc */}
      <View className="flex-row justify-between items-center px-5 mb-5">
        <View>
          <Text className="text-[24px] font-hanken-extrabold text-white mb-0.5">
            Lịch Sử
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant">
            Hoạt động tại trạm tủ
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onRefresh}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="refresh-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Dòng thời gian nhóm theo ngày tháng */}
      <ScrollView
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
      >
        {historyGroups.map((group) => (
          <View key={group.id} className="flex-row mb-6">
            {/* Cột mốc ngày tháng bên trái */}
            <View className="w-12 items-center pt-1 mr-3 shrink-0">
              <Text className="text-[18px] font-hanken-extrabold text-white leading-none">
                {group.day}
              </Text>
              <Text className="text-[10px] font-geist-bold text-on-surface-subtle mt-0.5">
                {group.month}
              </Text>
            </View>

            {/* Hộp nội dung sự kiện bên phải với thanh timeline kết nối các đơn hàng trong ngày */}
            <View
              className="flex-1 bg-surface-elevated rounded-2xl p-4 border border-outline"
              style={SHADOW.card}
            >
              {group.events.map((event, eventIndex) => {
                const isLast = eventIndex === group.events.length - 1;

                return (
                  <View key={event.id} className="flex-row items-stretch">
                    {/* Cột thanh timeline dọc kết nối các sự kiện trong ngày */}
                    <View className="items-center mr-3 w-3.5 shrink-0">
                      {/* Nút mốc trạng thái với viền bảo vệ công nghiệp */}
                      <View className="w-3.5 h-3.5 rounded-full items-center justify-center mt-0.5 bg-surface border border-outline">
                        <View
                          className={`w-2 h-2 rounded-full ${event.dotColor}`}
                        />
                      </View>

                      {/* Thanh kẻ dọc liên kết đến sự kiện tiếp theo */}
                      {!isLast && (
                        <View className="w-[1.5px] bg-outline flex-1 my-1" />
                      )}
                    </View>

                    {/* Nội dung chi tiết của sự kiện */}
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handleSelectShipment(event.shipmentId)}
                      className={`flex-1 ${!isLast ? "pb-4" : ""}`}
                    >
                      <View className="flex-row items-center justify-between mb-0.5">
                        <Text className="text-[11px] font-geist text-on-surface-subtle">
                          {event.time}
                        </Text>
                        <Text
                          className={`text-[12px] font-geist-bold ${event.statusColor}`}
                        >
                          {event.statusText}
                        </Text>
                      </View>
                      <Text className="text-[13px] font-hanken-bold text-white">
                        {event.title}
                      </Text>
                      {event.details && (
                        <Text className="text-[11px] font-geist text-on-surface-variant mt-0.5">
                          {event.details}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
