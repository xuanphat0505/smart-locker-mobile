import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  useLockerStore,
  ShipmentItem,
} from "@/store/useLockerStore";
import {
  SearchScanBar,
  ShipmentCard,
} from "@/components/molecules";
import { COLORS } from "@/constants/theme";

type FilterTab = "all" | "ready" | "overdue" | "relocated" | "delivered";

interface TabItem {
  key: FilterTab;
  label: string;
  count: number;
}

// Màn hình Danh Sách Bưu Phẩm dành riêng cho Cư Dân
export default function ShipmentsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { shipments } = useLockerStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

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

  const handleFilterChange = (filter: FilterTab) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setActiveFilter(filter);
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

  const filteredShipments = shipments.filter((s) => {
    const matchesFilter =
      activeFilter === "all" ? true : s.status === activeFilter;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Tiêu đề trang */}
      <View className="px-5 mb-4">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          Bưu Phẩm Của Tôi
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant">
          Theo dõi và quản lý mọi gói hàng của bạn tại trạm tủ
        </Text>
      </View>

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
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {filteredShipments.length === 0 ? (
          <View className="bg-surface rounded-xl p-10 items-center justify-center border border-outline/40 my-6">
            <Ionicons name="file-tray-outline" size={44} color={COLORS.onSurfaceSubtle} />
            <Text className="text-[15px] font-hanken-bold text-white mt-3">
              Không có bưu phẩm nào
            </Text>
            <Text className="text-[13px] font-hanken text-on-surface-variant mt-1 text-center">
              {searchQuery
                ? "Không tìm thấy bưu phẩm phù hợp với từ khóa"
                : "Không có bưu phẩm nào trong mục này"}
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
    </View>
  );
}
