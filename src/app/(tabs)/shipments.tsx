import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import {
  useLockerStore,
  ShipmentItem,
  LockerStation,
} from "@/store/useLockerStore";
import {
  SearchScanBar,
  ShipmentCard,
  StationFleetCard,
} from "@/components/molecules";
import { COLORS } from "@/constants/theme";

type FilterTab = "all" | "ready" | "overdue" | "relocated" | "delivered";
type StationFilter = "ALL" | "Tòa Tháp A" | "Tòa Tháp B" | "Tòa Tháp C";

interface TabItem {
  key: FilterTab;
  label: string;
  count: number;
}

// Màn hình tự động chuyển đổi giữa Danh Sách Bưu Phẩm (Cư Dân) và Mạng Lưới Trạm Tủ (Shipper)
export default function ShipmentsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentRole } = useAuthStore();
  const { shipments, stations } = useLockerStore();

  const isResident = currentRole === "RESIDENT";

  // State lọc cho Cư Dân
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  // State lọc cho Shipper
  const [stationFilter, setStationFilter] = useState<StationFilter>("ALL");

  const readyCount = shipments.filter((s) => s.status === "ready").length;
  const overdueCount = shipments.filter((s) => s.status === "overdue").length;
  const relocatedCount = shipments.filter((s) => s.status === "relocated").length;
  const deliveredCount = shipments.filter((s) => s.status === "delivered").length;

  const residentTabs: TabItem[] = [
    { key: "all", label: "Tất cả", count: shipments.length },
    { key: "ready", label: "Sẵn sàng lấy", count: readyCount },
    { key: "overdue", label: "Quá hạn lưu tủ", count: overdueCount },
    { key: "relocated", label: "Tại Lễ tân", count: relocatedCount },
    { key: "delivered", label: "Đã nhận", count: deliveredCount },
  ];

  const shipperTowerFilters: { key: StationFilter; label: string }[] = [
    { key: "ALL", label: "Tất cả các tòa" },
    { key: "Tòa Tháp A", label: "Tòa Tháp A" },
    { key: "Tòa Tháp B", label: "Tòa Tháp B" },
    { key: "Tòa Tháp C", label: "Tòa Tháp C" },
  ];

  const handleFilterChange = (filter: FilterTab) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setActiveFilter(filter);
  };

  const handleStationFilterChange = (filter: StationFilter) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setStationFilter(filter);
  };

  const handleOpenPickup = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode,
        locker: shipment.lockerCode,
      },
    });
  };

  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  const handleSelectStation = (station: LockerStation) => {
    router.push("/locker/select");
  };

  const filteredShipments = shipments.filter((s) => {
    const matchesFilter =
      activeFilter === "all" ? true : s.status === activeFilter;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredStations = stations.filter((st) => {
    if (stationFilter === "ALL") return true;
    return st.tower === stationFilter;
  });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Tiêu đề trang động theo vai trò */}
      <View className="px-5 mb-4">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          {isResident ? "Bưu Phẩm Của Tôi" : "Mạng Lưới Trạm Tủ (Fleet)"}
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant">
          {isResident
            ? "Theo dõi và quản lý mọi gói hàng của bạn tại trạm tủ"
            : "Kiểm tra số lượng ngăn trống thời gian thực trước khi tới trạm"}
        </Text>
      </View>

      {/* GIAO DIỆN DÀNH CHO CƯ DÂN */}
      {isResident ? (
        <>
          {/* Thanh tìm kiếm */}
          <View className="px-5 mb-3.5">
            <SearchScanBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onScanPress={() => router.push("/(tabs)/scan")}
              placeholder="Tìm theo mã vận đơn hoặc tên hàng..."
            />
          </View>

          {/* Bộ lọc phân đoạn con nhộng */}
          <View className="mb-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {residentTabs.map((tab) => {
                const isActive = activeFilter === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    activeOpacity={0.8}
                    onPress={() => handleFilterChange(tab.key)}
                    className={`flex-row items-center rounded-full px-3.5 py-2 mr-2 border ${
                      isActive
                        ? "bg-primary border-primary"
                        : "bg-surface-elevated border-outline"
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold mr-1.5 ${
                        isActive ? "text-white" : "text-on-surface-variant"
                      }`}
                    >
                      {tab.label}
                    </Text>
                    <View
                      className={`rounded-full px-1.5 py-0.5 ${
                        isActive ? "bg-black/25" : "bg-white/10"
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-geist-semibold ${
                          isActive ? "text-white" : "text-on-surface-variant"
                        }`}
                      >
                        {tab.count}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Danh sách bưu phẩm */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 110,
            }}
          >
            {filteredShipments.length === 0 ? (
              <View className="items-center justify-center py-15">
                <Ionicons
                  name="cube-outline"
                  size={60}
                  color={COLORS.onSurfaceSubtle}
                />
                <Text className="text-[16px] font-hanken-bold text-white mt-4 mb-1.5">
                  Không tìm thấy bưu phẩm nào
                </Text>
                <Text className="text-[13px] font-hanken text-on-surface-subtle text-center px-8">
                  Hãy thử tìm kiếm với từ khóa khác hoặc chuyển bộ lọc trạng
                  thái.
                </Text>
              </View>
            ) : (
              filteredShipments.map((item) => (
                <ShipmentCard
                  key={item.id}
                  item={item}
                  onPress={handleSelectShipment}
                  onQuickAction={
                    item.status === "ready" || item.status === "overdue"
                      ? handleOpenPickup
                      : undefined
                  }
                />
              ))
            )}
          </ScrollView>
        </>
      ) : (
        /* GIAO DIỆN DÀNH CHO SHIPPER (MẠNG LƯỚI TRẠM TỦ) */
        <>
          {/* Bộ lọc theo Tòa Nhà */}
          <View className="mb-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {shipperTowerFilters.map((tab) => {
                const isActive = stationFilter === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    activeOpacity={0.8}
                    onPress={() => handleStationFilterChange(tab.key)}
                    className={`flex-row items-center rounded-full px-3.5 py-2 mr-2 border ${
                      isActive
                        ? "bg-primary border-primary"
                        : "bg-surface-elevated border-outline"
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold ${
                        isActive ? "text-white" : "text-on-surface-variant"
                      }`}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Danh sách các cụm trạm tủ trong khu đô thị */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 110,
            }}
          >
            {filteredStations.map((station) => (
              <StationFleetCard
                key={station.id}
                station={station}
                onSelectStation={handleSelectStation}
              />
            ))}
          </ScrollView>
        </>
      )}
    </View>
  );
}
