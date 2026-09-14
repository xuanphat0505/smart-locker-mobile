import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { ShipmentItem } from "@/store/useLockerStore";
import {
  useShipments,
  isShipmentReady,
  isShipmentOverdue,
  isShipmentDelivered,
  groupShipments,
} from "@/hooks/useShipments";
import { ShipmentCard, ShipmentCardSkeleton } from "@/components/molecules";
import { COLORS, SHADOW } from "@/constants/theme";

type FilterTab = "all" | "ready" | "delivered" | "overdue";

interface TabItem {
  key: FilterTab;
  label: string;
  count: number;
}

// Màn hình quản lý danh sách bưu phẩm thiết kế chuẩn phong cách Citibox trên nền sáng bằng tiếng Anh
export default function ShipmentsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shipments, counts, isLoading, refreshing, onRefresh } = useShipments();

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
    try {
      Haptics.selectionAsync();
    } catch {}
    setActiveFilter(filter);
  };

  // Mở màn hình nhận hàng với mã OTP
  const handleOpenPickup = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode || "788011",
        locker: shipment.lockerCode || "01",
        stationCode: shipment.stationCode || "LK-S101-01",
      },
    });
  };

  // Xem chi tiết bưu kiện
  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  // Lọc danh sách kiện hàng theo tab đang chọn và từ khóa tìm kiếm
  const filteredShipments = shipments.filter((s) => {
    let matchesFilter = true;
    if (activeFilter === "ready") matchesFilter = isShipmentReady(s);
    else if (activeFilter === "delivered") matchesFilter = isShipmentDelivered(s);
    else if (activeFilter === "overdue") matchesFilter = isShipmentOverdue(s);

    const matchesSearch =
      (s.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.trackingCode || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Phân nhóm hiển thị tái sử dụng hàm tiện ích dùng chung từ hook
  const {
    ready: readyShipments,
    overdue: overdueShipments,
    delivered: deliveredShipments,
  } = groupShipments(filteredShipments);
  const showSkeleton = isLoading && !refreshing && shipments.length === 0;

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
          <Ionicons name="search-outline" size={18} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {/* Ô tìm kiếm nếu bật */}
      {showSearch && (
        <View className="px-5 mb-3">
          <View className="flex-row items-center bg-white rounded-2xl px-3.5 h-[48px] border border-slate-200 shadow-sm">
            <Ionicons
              name="search-outline"
              size={17}
              color="#94A3B8"
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by tracking ID or carrier..."
              placeholderTextColor="#94A3B8"
              className="flex-1 text-[13px] font-hanken text-slate-900 h-full ml-2"
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={16}
                  color="#94A3B8"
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

      {/* Danh sách bưu phẩm phân nhóm */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {showSkeleton ? (
          <View>
            <ShipmentCardSkeleton />
            <ShipmentCardSkeleton />
            <ShipmentCardSkeleton />
          </View>
        ) : filteredShipments.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Ionicons
              name="cube-outline"
              size={48}
              color="#CBD5E1"
            />
            <Text className="text-[15px] font-hanken-bold text-slate-800 mt-3 mb-1">
              No Shipments Found
            </Text>
            <Text className="text-[13px] font-hanken text-slate-500 text-center max-w-[260px]">
              When new parcels arrive at the locker, they will appear here automatically.
            </Text>
          </View>
        ) : (
          <>
            {/* Nhóm READY FOR PICKUP */}
            {readyShipments.length > 0 && (
              <View className="mb-4">
                <Text className="text-[11px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  READY FOR PICKUP
                </Text>
                {readyShipments.map((item) => (
                  <ShipmentCard
                    key={item.id}
                    item={item}
                    variant="card"
                    onPress={handleSelectShipment}
                    onQuickAction={handleOpenPickup}
                  />
                ))}
              </View>
            )}

            {/* Nhóm OVERDUE */}
            {overdueShipments.length > 0 && (
              <View className="mb-4">
                <Text className="text-[11px] font-geist-bold text-amber-500 uppercase tracking-wider mb-2.5">
                  OVERDUE
                </Text>
                {overdueShipments.map((item) => (
                  <ShipmentCard
                    key={item.id}
                    item={item}
                    variant="card"
                    onPress={handleSelectShipment}
                    onQuickAction={handleOpenPickup}
                  />
                ))}
              </View>
            )}

            {/* Nhóm PICKED UP */}
            {deliveredShipments.length > 0 && (
              <View className="mb-4">
                <Text className="text-[11px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  PICKED UP
                </Text>
                {deliveredShipments.map((item) => (
                  <ShipmentCard
                    key={item.id}
                    item={item}
                    variant="card"
                    onPress={handleSelectShipment}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
