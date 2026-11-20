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
import { useShipments } from "@/hooks/shipments/useShipments";
import { LoadMoreFooter } from "@/components/molecules/common/LoadMoreFooter";
import { COLORS, SHADOW } from "@/constants/theme";
import {
  HistoryDayGroup,
  HistoryEvent,
  convertShipmentsToHistory,
} from "@/utils/historyTimeline";

// Năm hiện tại, tính một lần để không ẩn/hiện nhãn năm bằng phép tính lặp ở mỗi lần render
const CURRENT_YEAR = String(new Date().getFullYear());

// Hai mốc liền kề chỉ được nối bằng thanh dọc khi cùng thuộc một đơn
const isSameShipment = (current: HistoryEvent, next?: HistoryEvent): boolean =>
  !!next && !!current.shipmentId && current.shipmentId === next.shipmentId;

// Một mốc sự kiện: thanh dọc chỉ nối tới mốc kế tiếp của cùng đơn, khác đơn thì ngăn bằng vạch mảnh
const HistoryEventRow = React.memo(function HistoryEventRow({
  event,
  isLast,
  isLinkedToNext,
  onSelectShipment,
}: {
  event: HistoryEvent;
  isLast: boolean;
  isLinkedToNext: boolean;
  onSelectShipment: (id?: string) => void;
}) {
  const spacingClass = isLinkedToNext
    ? "pb-3"
    : isLast
      ? ""
      : "pb-4 mb-4 border-b border-slate-100";

  return (
    <View className="flex-row items-stretch">
      {/* Cột timeline: chấm trạng thái và thanh nối trong phạm vi một đơn */}
      <View className="items-center mr-3 w-4 shrink-0">
        <View className="w-3.5 h-3.5 rounded-full items-center justify-center mt-1 bg-slate-50 border border-slate-200">
          <View className={`w-2 h-2 rounded-full ${event.dotColor}`} />
        </View>
        {isLinkedToNext && <View className="w-[1.5px] bg-slate-200 flex-1 my-1" />}
      </View>

      {/* Nội dung chi tiết của sự kiện */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onSelectShipment(event.shipmentId)}
        accessibilityRole="button"
        accessibilityLabel={`${event.statusText}, ${event.title}, ${event.time}`}
        className={`flex-1 ${spacingClass}`}
      >
        <View className="flex-row items-center justify-between mb-0.5">
          <Text className="text-[11px] font-geist-medium text-slate-400">
            {event.time}
          </Text>
          <Text className={`text-[12px] font-geist-bold ${event.statusColor}`}>
            {event.statusText}
          </Text>
        </View>
        <Text
          className="text-[14px] font-hanken-extrabold text-slate-900"
          numberOfLines={1}
          ellipsizeMode="middle"
        >
          {event.title}
        </Text>
        {event.details && (
          <Text className="text-[12px] font-hanken text-slate-500 mt-0.5" numberOfLines={1}>
            {event.details}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
});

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
        {group.year !== CURRENT_YEAR && (
          <Text className="text-[10px] font-geist-medium text-slate-300">{group.year}</Text>
        )}
      </View>

      {/* Hộp nội dung sự kiện bên phải với thanh timeline kết nối các đơn hàng trong ngày */}
      <View
        className="flex-1 bg-white rounded-[24px] p-4 border border-slate-100/90"
        style={SHADOW.card}
      >
        {group.events.map((event, eventIndex) => {
          const nextEvent = group.events[eventIndex + 1];
          return (
            <HistoryEventRow
              key={event.id}
              event={event}
              isLast={!nextEvent}
              isLinkedToNext={isSameShipment(event, nextEvent)}
              onSelectShipment={onSelectShipment}
            />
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
  const { shipments, refreshing, isLoadingMore, onRefresh, onLoadMore } =
    useShipments();

  // Chuyển đổi dữ liệu đơn hàng thực tế sang các mốc timeline
  const historyGroups = useMemo(() => convertShipmentsToHistory(shipments), [shipments]);

  // Giữ danh sách kiện mới nhất trong ref để hàm chọn kiện không đổi qua các lần render
  const shipmentsRef = useRef(shipments);
  shipmentsRef.current = shipments;

  // Điều hướng xem chi tiết bưu kiện kèm phản hồi rung xúc giác
  const handleSelectShipment = useCallback(
    (id?: string) => {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      const target = id ? shipmentsRef.current.find((s) => s.id === id) : null;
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
          <Ionicons name="refresh-outline" size={18} color={COLORS.primary} />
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
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={<LoadMoreFooter visible={isLoadingMore} />}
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
