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
import { useShipments } from "@/hooks/useShipments";
import { ShipmentCard, ShipmentCardSkeleton } from "@/components/molecules";
import { COLORS, SHADOW } from "@/constants/theme";

type FilterTab = "all" | "ready" | "delivered" | "overdue";

interface TabItem {
  key: FilterTab;
  label: string;
  count: number;
}

// Màn hình quản lý danh sách bưu phẩm thiết kế chuẩn theo Screen 2
export default function ShipmentsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shipments, counts, isLoading, refreshing, onRefresh } = useShipments();

  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const tabs: TabItem[] = [
    { key: "all", label: "Tất cả", count: counts.total },
    { key: "ready", label: "Chờ nhận", count: counts.ready },
    { key: "delivered", label: "Đã nhận", count: counts.delivered },
    { key: "overdue", label: "Quá hạn", count: counts.overdue },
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

  const filteredShipments = shipments.filter((s) => {
    const matchesFilter =
      activeFilter === "all" ? true : s.status === activeFilter;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const todayShipments = filteredShipments.filter(
    (s) => s.status === "ready" || s.status === "overdue",
  );
  const receivedShipments = filteredShipments.filter(
    (s) => s.status === "delivered",
  );
  const showSkeleton = isLoading && !refreshing && shipments.length === 0;

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header đỉnh: Tiêu đề + Phụ đề + Nút tìm kiếm */}
      <View className="flex-row justify-between items-center px-5 mb-3">
        <View>
          <Text className="text-[24px] font-hanken-extrabold text-white mb-0.5">
            Bưu Phẩm
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant">
            Theo dõi & quản lý bưu phẩm
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowSearch(!showSearch)}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="search-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Ô tìm kiếm nếu bật */}
      {showSearch && (
        <View className="px-5 mb-3">
          <View className="flex-row items-center bg-surface-elevated rounded-xl px-3.5 h-[46px] border border-outline">
            <Ionicons
              name="search-outline"
              size={17}
              color={COLORS.onSurfaceSubtle}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Nhập mã vận đơn hoặc tên bưu phẩm..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[13px] font-hanken text-white h-full ml-2"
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
                className={`flex-row items-center rounded-full px-3.5 py-1.5 mr-2 border ${
                  isActive
                    ? "bg-primary border-primary"
                    : "bg-surface-elevated border-outline"
                }`}
                style={isActive ? SHADOW.tactile : undefined}
              >
                <Text
                  className={`text-[12px] font-hanken-bold ${
                    isActive ? "text-white" : "text-on-surface-variant"
                  }`}
                >
                  {tab.label}
                </Text>
                <Text
                  className={`text-[11px] font-geist-semibold ml-1.5 ${
                    isActive ? "text-white" : "text-on-surface-subtle"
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
              color={COLORS.onSurfaceSubtle}
            />
            <Text className="text-[14px] font-hanken-bold text-white mt-3 mb-1">
              Không có bưu phẩm nào khác
            </Text>
            <Text className="text-[12px] font-hanken text-on-surface-variant text-center max-w-[260px]">
              Khi có bưu phẩm mới, chúng tôi sẽ thông báo cho bạn.
            </Text>
          </View>
        ) : (
          <>
            {/* Nhóm HÔM NAY / CHỜ NHẬN */}
            {todayShipments.length > 0 && (
              <View className="mb-4">
                <Text className="text-[11px] font-geist-bold text-on-surface-subtle uppercase tracking-wider mb-2.5">
                  HÔM NAY
                </Text>
                {todayShipments.map((item) => (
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

            {/* Nhóm ĐÃ NHẬN */}
            {receivedShipments.length > 0 && (
              <View className="mb-4">
                <Text className="text-[11px] font-geist-bold text-on-surface-subtle uppercase tracking-wider mb-2.5">
                  ĐÃ NHẬN
                </Text>
                {receivedShipments.map((item) => (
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
