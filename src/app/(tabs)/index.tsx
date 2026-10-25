import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";
import {
  DashboardHeader,
  ResidentHeroCard,
  SmartBoxBanner,
  QuickActionRow,
  ShipmentCard,
  ShipmentCardSkeleton,
} from "@/components/molecules";
import { NotificationBottomSheet } from "@/components/organisms";
import { useNotificationStore } from "@/store/useNotificationStore";
import { COLORS, SHADOW } from "@/constants/theme";
import { sortShipmentsByUrgency } from "@/utils/shipmentStatus.util";

// Màn hình trang chủ cư dân thiết kế chuẩn phong cách Citibox hỗ trợ chuyển đổi giao diện linh hoạt
export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuthStore();
  const shipments = useLockerStore((state) => state.shipments);
  const fetchMyPackages = useLockerStore((state) => state.fetchMyPackages);
  const isLoading = useLockerStore((state) => state.isLoading);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const [refreshing, setRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(
    shipments.length === 0,
  );
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Xác định trạng thái hội viên VIP của người dùng
  const isVip =
    user?.subscriptionStatus === "ACTIVE" &&
    (!user?.subscriptionExpiresAt ||
      new Date(user.subscriptionExpiresAt).getTime() > Date.now());

  // Tự động làm mới danh sách bưu phẩm mỗi khi màn hình trang chủ được hiển thị
  useFocusEffect(
    useCallback(() => {
      fetchMyPackages().finally(() => {
        setIsInitialLoading(false);
      });
    }, [fetchMyPackages]),
  );

  // Làm mới danh sách khi kéo xuống
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyPackages();
    setRefreshing(false);
  }, [fetchMyPackages]);

  // Phân tách bưu phẩm chờ nhận và sắp xếp ưu tiên kiện hàng khẩn cấp lên trước
  const pendingShipments = sortShipmentsByUrgency(
    shipments.filter(
      (s) =>
        s.status === "WAITING_FOR_PICKUP" ||
        s.status === "OVERDUE" ||
        s.status === "ready" ||
        s.status === "overdue",
    ),
  );
  const urgentShipment = pendingShipments[0];
  const secondaryPending = pendingShipments[1];
  const remainingShipments = pendingShipments.slice(2);

  const deliveredShipments = shipments.filter(
    (s) => s.status === "PICKED_UP" || s.status === "delivered",
  );

  const showSkeleton =
    (isLoading || isInitialLoading) && !refreshing && shipments.length === 0;

  // Điều hướng đến màn hình mở tủ nhận hàng
  const handleOpenPickup = (shipment: {
    id: string;
    otpCode?: string;
    lockerCode?: string;
    stationCode?: string;
    [key: string]: any;
  }) => {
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

  // Xem chi tiết bưu phẩm
  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  // Mở màn hình máy ảnh quét mã QR trạm tủ
  const handleOpenScan = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/(tabs)/scan");
  };

  // Mở màn hình nhập mã PIN nhận hàng thủ công
  const handleOpenKeypad = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const defaultStation = user?.assignedLocker?.code || urgentShipment?.stationCode;
    router.push({
      pathname: "/locker/enter-pin",
      params: defaultStation ? { stationCode: defaultStation } : undefined,
    });
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 125 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Header Citibox: Avatar, Brand Logo citibox, Bell, Greeting */}
        <DashboardHeader
          userName={user.name || "John"}
          apartment={user.apartment || "A101"}
          pendingCount={pendingShipments.length}
          unreadNotifications={unreadCount}
          onNotificationPress={() => setIsNotificationOpen(true)}
        />

        {/* Khối bưu phẩm chính chuyển đổi động theo trạng thái */}
        <View className="px-5">
          {showSkeleton ? (
            <>
              <ShipmentCardSkeleton />
              <ShipmentCardSkeleton />
            </>
          ) : (
            <>
              {urgentShipment ? (
                <>
                  {/* Thẻ đen khẩn cấp đầu tiên */}
                  <ResidentHeroCard
                    shipment={urgentShipment}
                    onOpenLocker={handleOpenPickup}
                    isVip={isVip}
                  />

                  {/* Thẻ trắng chờ lấy thứ hai sử dụng ShipmentCard variant="pickup" */}
                  {secondaryPending ? (
                    <ShipmentCard
                      item={secondaryPending}
                      variant="pickup"
                      onPress={handleOpenPickup}
                      isVip={isVip}
                    />
                  ) : null}

                  {/* Các bưu phẩm chờ nhận còn lại */}
                  {remainingShipments.map((item) => (
                    <ShipmentCard
                      key={item.id}
                      item={item}
                      variant="pickup"
                      onPress={handleOpenPickup}
                      isVip={isVip}
                    />
                  ))}

                  {/* Nút Xem bưu phẩm đã nhận dạng pill trắng chuẩn Citibox */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => router.push("/(tabs)/history")}
                    className="w-full bg-white py-3.5 rounded-full border border-slate-200/90 items-center justify-center my-3"
                    style={SHADOW.card}
                  >
                    <Text className="text-[13px] font-hanken-bold text-slate-800">
                      View Collected Parcels
                    </Text>
                  </TouchableOpacity>
                </>
              ) : null}

              {/* Banner Smart Box và dãy phím tắt QuickActionRow luôn luôn hiển thị */}
              <SmartBoxBanner />
              <QuickActionRow
                onScanPress={handleOpenScan}
                onKeypadPress={handleOpenKeypad}
              />
            </>
          )}

          {/* Danh sách bưu phẩm đã hoàn tất gần đây */}
          {deliveredShipments.length > 0 ? (
            <View className="mt-1">
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-[17px] font-hanken-extrabold text-slate-900">
                  Recent Activities
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/(tabs)/history")}
                  className="flex-row items-center"
                >
                  <Text className="text-[13px] font-hanken-bold text-primary mr-1">
                    See all
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              </View>

              {deliveredShipments.slice(0, 3).map((item) => (
                <ShipmentCard
                  key={item.id}
                  item={item}
                  variant="card"
                  onPress={handleSelectShipment}
                />
              ))}
            </View>
          ) : !urgentShipment ? (
            /* Hướng dẫn thân thiện dành cho cư dân mới chưa có đơn hàng */
            <View
              className="bg-white rounded-[24px] p-5 border border-slate-100 items-center mb-5"
              style={SHADOW.card}
            >
              <View className="w-12 h-12 rounded-2xl bg-slate-100 justify-center items-center mb-3 border border-slate-200/60">
                <Ionicons
                  name="shield-checkmark-outline"
                  size={24}
                  color={COLORS.primary}
                />
              </View>
              <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-1 text-center">
                Ready for Deliveries
              </Text>
              <Text className="text-[12px] font-hanken text-slate-500 text-center leading-5 max-w-[280px]">
                Provide your apartment locker address when ordering online. Your
                parcels will be safely stored 24/7.
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Bảng trượt thông báo từ đáy */}
      <NotificationBottomSheet
        visible={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        onOpenPickup={handleOpenPickup}
      />
    </View>
  );
}
