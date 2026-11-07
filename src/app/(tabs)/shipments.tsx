import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { safeSelection } from "@/utils/haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import { useShipments } from "@/hooks/shipments/useShipments";
import { LoadMoreFooter } from "@/components/molecules/common";
import {
  isShipmentReady,
  isShipmentOverdue,
  isShipmentDelivered,
  groupShipments,
} from "@/utils/shipmentStatus";
import { ShipmentCard, ShipmentCardSkeleton } from "@/components/molecules";
import { COLORS, SHADOW } from "@/constants/theme";

type FilterTab = "all" | "ready" | "delivered" | "overdue";

interface TabItem {
  key: FilterTab;
  label: string;
  count: number;
}

// Một dòng trong danh sách: tiêu đề nhóm hoặc một kiện hàng
type ShipmentRow =
  | { type: "header"; key: string; label: string; tone: "slate" | "amber"; isFirst: boolean }
  | { type: "item"; key: string; shipment: ShipmentItem; canQuickAction: boolean };

// Làm phẳng các nhóm đã lọc thành danh sách dòng để FlatList chỉ dựng những dòng đang hiển thị
const buildShipmentRows = (items: ShipmentItem[]): ShipmentRow[] => {
  const groups = groupShipments(items);
  const sections = [
    { key: "ready", label: "READY FOR PICKUP", tone: "slate" as const, list: groups.ready, canQuickAction: true },
    { key: "overdue", label: "OVERDUE", tone: "amber" as const, list: groups.overdue, canQuickAction: true },
    { key: "delivered", label: "PICKED UP", tone: "slate" as const, list: groups.delivered, canQuickAction: false },
  ];

  const rows: ShipmentRow[] = [];
  sections.forEach((section) => {
    if (section.list.length === 0) return;
    rows.push({
      type: "header",
      key: `header-${section.key}`,
      label: section.label,
      tone: section.tone,
      isFirst: rows.length === 0,
    });
    section.list.forEach((shipment) => {
      rows.push({
        type: "item",
        key: shipment.id,
        shipment,
        canQuickAction: section.canQuickAction,
      });
    });
  });
  return rows;
};

// Màn hình quản lý danh sách bưu phẩm thiết kế chuẩn phong cách Citibox trên nền sáng bằng tiếng Anh
export default function ShipmentsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    shipments,
    counts,
    isLoading,
    refreshing,
    isLoadingMore,
    onRefresh,
    onLoadMore,
  } = useShipments();

  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const tabs: TabItem[] = [
    { key: "all", label: "All", count: counts.total },
    { key: "ready", label: "Ready", count: counts.ready },
    { key: "delivered", label: "Picked Up", count: counts.delivered },
    { key: "overdue", label: "Overdue", count: counts.overdue },
  ];

  // Chuyển đổi tab lọc trạng thái
  const handleFilterChange = (filter: FilterTab) => {
    safeSelection();
    setActiveFilter(filter);
  };

  // Mở màn hình nhận hàng với mã OTP
  const handleOpenPickup = useCallback(
    (shipment: ShipmentItem) => {
      router.push({
        pathname: "/locker/pickup",
        params: {
          id: shipment.id,
          otp: shipment.otpCode,
          locker: shipment.lockerCode,
          stationCode: shipment.stationCode,
        },
      });
    },
    [router],
  );

  // Xem chi tiết bưu kiện
  const handleSelectShipment = useCallback(
    (shipment: ShipmentItem) => {
      router.push({
        pathname: "/shipment/[id]",
        params: { id: shipment.id },
      });
    },
    [router],
  );

  // Lọc danh sách kiện hàng theo tab đang chọn và từ khóa tìm kiếm rồi làm phẳng thành các dòng hiển thị
  const rows = useMemo(() => {
    const keyword = searchQuery.toLowerCase();
    const filtered = shipments.filter((s) => {
      let matchesFilter = true;
      if (activeFilter === "ready") matchesFilter = isShipmentReady(s);
      else if (activeFilter === "delivered") matchesFilter = isShipmentDelivered(s);
      else if (activeFilter === "overdue") matchesFilter = isShipmentOverdue(s);

      const matchesSearch =
        (s.title || "").toLowerCase().includes(keyword) ||
        (s.trackingCode || "").toLowerCase().includes(keyword);
      return matchesFilter && matchesSearch;
    });
    return buildShipmentRows(filtered);
  }, [shipments, activeFilter, searchQuery]);

  const showSkeleton = isLoading && !refreshing && shipments.length === 0;

  // Dựng một dòng: tiêu đề nhóm hoặc thẻ bưu kiện
  const renderRow = useCallback(
    ({ item }: { item: ShipmentRow }) => {
      if (item.type === "header") {
        return (
          <Text
            className={`text-[11px] font-geist-bold uppercase tracking-wider mb-2.5 ${
              item.isFirst ? "" : "mt-4"
            } ${item.tone === "amber" ? "text-amber-500" : "text-slate-400"}`}
          >
            {item.label}
          </Text>
        );
      }
      return (
        <ShipmentCard
          item={item.shipment}
          variant="card"
          onPress={handleSelectShipment}
          onQuickAction={item.canQuickAction ? handleOpenPickup : undefined}
        />
      );
    },
    [handleSelectShipment, handleOpenPickup],
  );

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header đỉnh: Tiêu đề + Phụ đề + Nút tìm kiếm */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <View>
          <Text className="text-[26px] font-hanken-extrabold text-slate-900 tracking-tight">
            Shipments
          </Text>
          <Text className="text-[13px] font-hanken text-slate-500">
            Track & manage your parcels
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowSearch(!showSearch)}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200 shadow-sm"
        >
          <Ionicons name="search-outline" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Ô tìm kiếm nếu bật */}
      {showSearch && (
        <View className="px-5 mb-3">
          <View className="flex-row items-center bg-white rounded-2xl px-3.5 h-[48px] border border-slate-200 shadow-sm">
            <Ionicons
              name="search-outline"
              size={17}
              color={COLORS.onSurfaceSubtle}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by tracking ID or carrier..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[13px] font-hanken text-slate-900 h-full ml-2"
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={16}
                  color={COLORS.onSurfaceSubtle}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Thanh tab con nhộng (Filter Pills) */}
      <View className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {tabs.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => handleFilterChange(tab.key)}
                className={`flex-row items-center rounded-full px-4 py-2 mr-2 border ${
                  isActive
                    ? "bg-primary border-primary"
                    : "bg-white border-slate-200"
                }`}
                style={isActive ? SHADOW.tactile : SHADOW.card}
              >
                <Text
                  className={`text-[12px] font-hanken-bold ${
                    isActive ? "text-white" : "text-slate-700"
                  }`}
                >
                  {tab.label}
                </Text>
                <Text
                  className={`text-[11px] font-geist-semibold ml-1.5 ${
                    isActive ? "text-white" : "text-slate-400"
                  }`}
                >
                  {tab.count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Danh sách bưu phẩm phân nhóm, chỉ dựng những dòng đang hiển thị */}
      <FlatList
        data={showSkeleton ? [] : rows}
        keyExtractor={(row) => row.key}
        renderItem={renderRow}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={<LoadMoreFooter visible={isLoadingMore} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          showSkeleton ? (
            <View>
              <ShipmentCardSkeleton />
              <ShipmentCardSkeleton />
              <ShipmentCardSkeleton />
            </View>
          ) : (
            <View className="items-center justify-center py-16">
              <Ionicons name="cube-outline" size={48} color="#CBD5E1" />
              <Text className="text-[15px] font-hanken-bold text-slate-800 mt-3 mb-1">
                No Shipments Found
              </Text>
              <Text className="text-[13px] font-hanken text-slate-500 text-center max-w-[260px]">
                When new parcels arrive at the locker, they will appear here automatically.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}
