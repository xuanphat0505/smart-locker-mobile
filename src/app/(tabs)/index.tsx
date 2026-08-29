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
  ShipperManifestItem,
} from "@/store/useLockerStore";
import {
  ResidentHeroCard,
  ShipperKPICard,
  ShipperManifestCard,
  SearchScanBar,
  ShipmentCard,
} from "@/components/molecules";
import { IconButton, GlowButton } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình dashboard
export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentRole, user, switchRole } = useAuthStore();
  const { shipments, manifestItems, updateDraft } = useLockerStore();
  const [searchQuery, setSearchQuery] = useState("");

  const isResident = currentRole === "RESIDENT";
  const readyShipment = shipments.find((s) => s.status === "ready");
  const filteredShipments = shipments.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Xử lý chuyển đổi vai trò
  const handleSwitchRole = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    switchRole();
  };

  // Mở màn hình nhận hàng OTP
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

  // Chuyển tới màn hình chi tiết bưu phẩm
  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  // Shipper bấm gán tủ cho một kiện hàng trong danh sách ca giao (Manifest)
  const handleDropManifestItem = (item: ShipperManifestItem) => {
    updateDraft({
      trackingId: item.trackingCode,
      receiverName: item.receiverName,
      receiverPhone: item.receiverPhone,
      apartment: item.apartment,
      carrier: item.carrier,
      weight: item.weight,
      packageSize: item.suggestedSize,
      selectedLockerCode: "04",
    });
    router.push("/locker/select");
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Header trên cùng: Avatar, Tên, Nút đổi vai trò & Thông báo */}
        <View className="flex-row justify-between items-center mb-2">
          <View className="flex-row items-center">
            <View className="relative mr-3">
              <View className="w-11 h-11 rounded-full bg-surface-elevated justify-center items-center border-[1.5px] border-outline">
                <Ionicons
                  name={isResident ? "person" : "bicycle"}
                  size={20}
                  color={COLORS.primary}
                />
              </View>
              <View className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-background" />
            </View>

            <View className="justify-center">
              <Text className="text-[12px] font-hanken text-on-surface-variant">
                {isResident ? "Xin chào," : "Tài xế giao vận:"}
              </Text>
              <Text className="text-[17px] font-hanken-extrabold text-white">
                {user.name}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            {/* Nút chuyển nhanh vai trò để demo tiện lợi */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSwitchRole}
              className="flex-row items-center bg-primary px-3 py-1.5 rounded-full mr-2.5"
              style={SHADOW.glowOrange}
            >
              <Ionicons
                name="swap-horizontal"
                size={14}
                color="#FFFFFF"
                className="mr-1"
              />
              <Text className="text-[11px] font-hanken-extrabold text-white tracking-[0.5px] ml-1">
                {isResident ? "CƯ DÂN" : "SHIPPER"}
              </Text>
            </TouchableOpacity>

            <IconButton
              icon={
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color="#FFFFFF"
                />
              }
              onPress={() => {}}
              size="sm"
            />
          </View>
        </View>

        {/* Thanh phụ đề địa chỉ căn hộ hoặc mã định danh shipper */}
        <View className="flex-row items-center bg-surface-elevated px-3 py-1.5 rounded-md mb-5 self-start border border-outline">
          <Ionicons
            name={isResident ? "home-outline" : "navigate-outline"}
            size={14}
            color={COLORS.onSurfaceVariant}
          />
          <Text className="text-[12px] font-hanken text-on-surface-variant ml-1.5">
            {isResident
              ? `${user.buildingName} • ${user.apartment}`
              : `Tuyến phát: Green Park (Tòa A & B) • ${user.carrierName}`}
          </Text>
        </View>

        {/* NỘI DUNG RIÊNG CHO VAI TRÒ CƯ DÂN (CONSUMER WORKSPACE) */}
        {isResident && (
          <>
            {/* Thẻ Hero thông báo có hàng đến nếu có đơn sẵn sàng */}
            {readyShipment && (
              <ResidentHeroCard
                shipment={readyShipment}
                onOpenLocker={handleOpenPickup}
              />
            )}

            {/* Thanh tìm kiếm và quét mã nhanh */}
            <SearchScanBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onScanPress={() => router.push("/(tabs)/scan")}
              placeholder="Tìm bưu phẩm, mã vận đơn..."
              className="mb-5"
            />

            {/* Tiêu đề mục bưu phẩm gần đây */}
            <View className="flex-row justify-between items-center mb-3.5">
              <Text className="text-[16px] font-hanken-bold text-white">
                Bưu Phẩm Của Bạn
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/shipments")}
                className="flex-row items-center"
              >
                <Text className="text-[13px] font-hanken-bold text-primary mr-0.5">
                  Xem tất cả
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={14}
                  color={COLORS.primary}
                />
              </TouchableOpacity>
            </View>

            {/* Danh sách các bưu phẩm */}
            {filteredShipments.map((item) => (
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
            ))}
          </>
        )}

        {/* NỘI DUNG RIÊNG CHO VAI TRÒ TÀI XẾ SHIPPER (LOGISTICS WORKSPACE) */}
        {!isResident && (
          <>
            {/* Thẻ KPI năng suất ca làm việc chuyên nghiệp */}
            <ShipperKPICard />

            {/* Nút tác vụ nhanh: Quét barcode liên tục */}
            <View className="mb-5">
              <GlowButton
                title="QUÉT MÃ VẬN ĐƠN MỚI"
                onPress={() => router.push("/(tabs)/scan")}
                variant="primary"
                size="md"
                icon={
                  <Ionicons name="barcode-outline" size={20} color="#FFFFFF" />
                }
              />
            </View>

            {/* Tiêu đề danh sách chuyến phát trong ca (Manifest) */}
            <View className="flex-row justify-between items-center mb-3.5">
              <Text className="text-[16px] font-hanken-bold text-white">
                Chuyến Phát Ca Hôm Nay (Manifest)
              </Text>
              <View className="bg-primary/15 px-2 py-0.5 rounded-full">
                <Text className="text-[11px] font-geist-semibold text-primary">
                  {
                    manifestItems.filter((m) => m.status === "PENDING_DROP")
                      .length
                  }{" "}
                  kiện chờ giao
                </Text>
              </View>
            </View>

            {/* Danh sách các kiện hàng trong ca phát của Shipper */}
            {manifestItems.map((manifest) => (
              <ShipperManifestCard
                key={manifest.id}
                item={manifest}
                onDropToLocker={handleDropManifestItem}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}
