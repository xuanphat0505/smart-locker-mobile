import React, { useState, useEffect, useCallback } from "react";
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
import { useAuthStore } from "@/store/useAuthStore";
import { useLockerStore, ShipmentItem } from "@/store/useLockerStore";
import {
  ResidentHeroCard,
  ShipmentCard,
  ShipmentCardSkeleton,
} from "@/components/molecules";
import { NotificationBottomSheet } from "@/components/organisms";
import { useNotifications } from "@/hooks/useNotifications";
import { getGreeting } from "@/utils/format";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình trang chủ cư dân tích hợp bảng điều khiển trạm tủ thông minh
export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuthStore();
  const { shipments, fetchMyPackages, isLoading } = useLockerStore();
  const { unreadCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(shipments.length === 0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Tải danh sách bưu kiện từ máy chủ backend khi mở màn hình
  useEffect(() => {
    fetchMyPackages().finally(() => {
      setIsInitialLoading(false);
    });
  }, [fetchMyPackages]);

  // Kéo xuống để làm mới danh sách kiện hàng và dữ liệu trạm tủ
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyPackages();
    setRefreshing(false);
  }, [fetchMyPackages]);

  const readyShipment = shipments.find(
    (s) => s.status === "ready" || s.status === "overdue",
  );

  const filteredShipments = shipments;
  const showSkeleton =
    (isLoading || isInitialLoading) && !refreshing && shipments.length === 0;

  // Mở màn hình nhận hàng với mã OTP của kiện bưu phẩm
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

  // Điều hướng đến màn hình chi tiết bưu kiện
  const handleSelectShipment = (shipment: ShipmentItem) => {
    router.push({
      pathname: "/shipment/[id]",
      params: { id: shipment.id },
    });
  };

  // Mở máy quét camera tại trạm tủ kèm phản hồi rung xúc giác
  const handleOpenScan = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/(tabs)/scan");
  };

  // Mở màn hình nhập mã mở tủ thủ công kèm phản hồi rung xúc giác
  const handleOpenKeypad = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/locker/pickup");
  };


  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 115 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Thanh tiêu đề đỉnh: Tên khu căn hộ & Nút chuông thông báo */}
        <View className="flex-row justify-between items-center px-5 mb-3">
          <View className="mb-4">
            <Text className="text-[13px] font-hanken text-on-surface-variant">
              {getGreeting()}
            </Text>
            <Text
              className="text-[26px] font-hanken-extrabold text-white leading-8 my-0.5"
              numberOfLines={1}
            >
              {user.name || "Ưbauwbw"}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <Ionicons
                name="location-sharp"
                size={12}
                color={COLORS.primary}
              />
              <Text className="text-[12px] font-geist text-on-surface-variant ml-1">
                Căn hộ {user.apartment || "A101"}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              try {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              } catch {}
              setIsNotificationOpen(true);
            }}
            className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline relative"
          >
            <Ionicons name="notifications-outline" size={18} color="#FFFFFF" />
            {unreadCount > 0 && (
              <View className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary justify-center items-center border-2 border-background">
                <Text className="text-[10px] font-geist-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Khối bưu phẩm ưu tiên hoặc trạng thái tủ sẵn sàng */}
        {readyShipment ? (
          <View className="px-5">
            <ResidentHeroCard
              shipment={readyShipment}
              onOpenLocker={handleOpenPickup}
            />
          </View>
        ) : (
          <View className="px-5 mb-5">
            <View
              className="bg-surface rounded-2xl p-4 border border-outline"
              style={SHADOW.card}
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center bg-success/10 px-2.5 py-1 rounded border border-success/20">
                  <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
                  <Text className="text-[10px] font-geist-semibold text-success tracking-[0.4px]">
                    SẴN SÀNG TIẾP NHẬN
                  </Text>
                </View>
                <Text className="text-[11px] font-geist text-on-surface-subtle">
                  24/24 Ngăn An Toàn
                </Text>
              </View>

              <Text className="text-[16px] font-hanken-extrabold text-white mb-1">
                Không Có Bưu Phẩm Chờ Lấy
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-variant leading-5 mb-3">
                Khi shipper gửi hàng vào tủ, mã mở tủ OTP sẽ lập tức hiển thị
                tại đây.
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleOpenScan}
                className="flex-row items-center justify-center bg-surface-elevated py-2.5 rounded-xl border border-outline"
              >
                <Ionicons
                  name="scan-outline"
                  size={15}
                  color={COLORS.primary}
                />
                <Text className="text-[12px] font-hanken-bold text-white ml-2">
                  Quét mã tại trạm tủ
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Hai phím thao tác phần cứng công nghiệp chuẩn mẫu */}
        <View className="flex-row gap-3 px-5 mb-5">
          {/* Phím 1: Quét QR */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenScan}
            className="flex-1 bg-surface-elevated p-3.5 rounded-2xl border border-outline flex-row items-center"
            style={SHADOW.tactile}
          >
            <View className="w-10 h-10 rounded-xl bg-primary/12 border border-primary/30 justify-center items-center mr-3">
              <Ionicons
                name="qr-code-outline"
                size={20}
                color={COLORS.primary}
              />
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-hanken-bold text-white">
                Quét QR Trạm
              </Text>
              <Text className="text-[10px] font-hanken text-on-surface-variant mt-0.5">
                Mở camera quét tại tủ
              </Text>
            </View>
          </TouchableOpacity>

          {/* Phím 2: Nhập mã mở tủ */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenKeypad}
            className="flex-1 bg-surface-elevated p-3.5 rounded-2xl border border-outline flex-row items-center"
            style={SHADOW.tactile}
          >
            <View className="w-10 h-10 rounded-xl bg-surface justify-center items-center mr-3 border border-outline">
              <Ionicons name="keypad-outline" size={20} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-hanken-bold text-white">
                Nhập Mã OTP
              </Text>
              <Text className="text-[10px] font-hanken text-on-surface-variant mt-0.5">
                Mở tủ bằng mã 6 số
              </Text>
            </View>
          </TouchableOpacity>
        </View>


        {/* Tiêu đề danh sách bưu phẩm */}
        <View className="flex-row justify-between items-center px-5 mb-3">
          <View className="flex-row items-center">
            <Text className="text-[17px] font-hanken-extrabold text-white mr-2">
              Bưu Phẩm Của Bạn
            </Text>
            <View className="bg-surface-elevated px-2 py-0.5 rounded-full border border-outline">
              <Text className="text-[11px] font-geist-semibold text-primary">
                {filteredShipments.length}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(tabs)/shipments")}
            className="flex-row items-center"
          >
            <Text className="text-[13px] font-hanken-bold text-primary mr-1">
              Xem tất cả
            </Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Danh sách bưu phẩm sử dụng ShipmentCard chuẩn */}
        <View className="px-5">
          {showSkeleton ? (
            <>
              <ShipmentCardSkeleton />
              <ShipmentCardSkeleton />
            </>
          ) : filteredShipments.length === 0 ? (
            <View className="bg-surface rounded-2xl p-7 items-center border border-outline">
              <View className="w-12 h-12 rounded-xl bg-surface-elevated justify-center items-center mb-3 border border-outline">
                <Ionicons
                  name="cube-outline"
                  size={24}
                  color={COLORS.onSurfaceSubtle}
                />
              </View>
              <Text className="text-[14px] font-hanken-bold text-white mb-1 text-center">
                Không tìm thấy bưu phẩm nào
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-variant text-center">
                Hiện tại bạn chưa có kiện hàng nào tại trạm tủ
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
        </View>
      </ScrollView>

      {/* Bảng trượt thông báo từ đáy màn hình */}
      <NotificationBottomSheet
        visible={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        onOpenPickup={handleOpenPickup}
      />
    </View>
  );
}
