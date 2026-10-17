import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { useLockerStore } from "@/store/useLockerStore";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS } from "@/constants/theme";
import { showSuccessToast } from "@/config/toastConfig";

// Nhãn trạng thái bưu kiện hiển thị cho cư dân
const STATUS_LABELS: Record<string, string> = {
  PICKED_UP: "Picked up",
  WAITING_FOR_PICKUP: "Waiting for pickup",
  OVERDUE: "Overdue",
  RETURNED: "Returned to sender",
};

// Định dạng chuỗi thời gian ISO thành ngày, giờ ngắn gọn, trả về rỗng nếu không hợp lệ
const formatDateTime = (iso?: string): string => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Màn hình thông tin bưu kiện hiển thị ngay sau khi cư dân lấy hàng thành công
export default function ParcelInfoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { shipments, fetchPackageDetail } = useLockerStore();
  const [hasLoaded, setHasLoaded] = useState(false);

  const shipment = shipments.find((s) => s.id === params.id);

  // Làm mới thông tin bưu kiện từ máy chủ để có trạng thái và giờ lấy hàng chính xác
  useEffect(() => {
    if (!params.id) {
      setHasLoaded(true);
      return;
    }
    fetchPackageDetail(params.id).finally(() => setHasLoaded(true));
  }, [params.id, fetchPackageDetail]);

  // Sao chép mã vận đơn vào bộ nhớ tạm
  const handleCopyTracking = async () => {
    if (!shipment?.trackingCode) return;
    await Clipboard.setStringAsync(shipment.trackingCode);
    showSuccessToast("Copied", "Tracking number copied to clipboard");
  };

  // Gọi cho tài xế đã giao kiện hàng nếu có số điện thoại
  const handleCallCourier = () => {
    if (shipment?.shipperPhone) {
      Linking.openURL(`tel:${shipment.shipperPhone}`);
    }
  };

  // Mở biểu mẫu báo lỗi với nhóm tủ và mã trạm của kiện hàng này
  const handleReportProblem = () => {
    router.push({
      pathname: "/issues/new",
      params: { category: "LOCKER", lockerCode: shipment?.stationCode },
    });
  };

  const goHome = () => router.replace("/(tabs)");

  if (!shipment) {
    return (
      <View
        className="flex-1 bg-background items-center justify-center px-8"
        style={{ paddingTop: insets.top }}
      >
        <Text className="text-[16px] font-hanken-bold text-on-surface text-center">
          {hasLoaded ? "Parcel not found" : "Loading parcel"}
        </Text>
        {hasLoaded ? (
          <View className="w-full mt-6">
            <GlowButton
              title="Back to home"
              onPress={goHome}
              variant="primary"
              size="lg"
            />
          </View>
        ) : null}
      </View>
    );
  }

  const courierName = shipment.shipperName || shipment.senderName || shipment.carrier;
  const isPickedUp = shipment.status === "PICKED_UP";
  const droppedOff = formatDateTime(shipment.droppedOffAt || shipment.createdAt);
  const pickedUp = formatDateTime(shipment.pickedUpAt);
  const placeLine = [shipment.lockerCode ? `Box #${shipment.lockerCode}` : "", shipment.tower]
    .filter(Boolean)
    .join(", ");

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Thanh tiêu đề */}
      <View className="flex-row items-center px-4 h-14">
        <TouchableOpacity
          onPress={goHome}
          hitSlop={8}
          accessibilityLabel="Back to home"
          className="w-10 h-10 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.onSurface} />
        </TouchableOpacity>
        <Text className="flex-1 text-center text-[17px] font-hanken-bold text-on-surface">
          Parcel information
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      >
        {/* Người giao, trạng thái và mã vận đơn */}
        <View className="bg-surface rounded-2xl border border-outline mb-3">
          <View className="p-4">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                <Text className="text-[15px] font-hanken-extrabold text-primary">
                  {courierName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text
                className="flex-1 text-[16px] font-hanken text-on-surface-variant"
                numberOfLines={1}
              >
                {courierName}
              </Text>
              {shipment.shipperPhone ? (
                <TouchableOpacity
                  onPress={handleCallCourier}
                  hitSlop={8}
                  accessibilityLabel="Call courier"
                >
                  <Ionicons
                    name="call-outline"
                    size={22}
                    color={COLORS.onSurfaceVariant}
                  />
                </TouchableOpacity>
              ) : null}
            </View>

            <Text className="text-[14px] font-hanken text-on-surface-variant mt-4">
              {shipment.carrier}
            </Text>
            <Text className="text-[17px] font-hanken-bold text-on-surface mt-0.5">
              {STATUS_LABELS[shipment.status] || "Status unavailable"}
              {shipment.lockerCode ? ` at box ${shipment.lockerCode}` : ""}
            </Text>
          </View>

          <View className="flex-row items-center justify-between px-4 py-3.5 border-t border-outline-variant">
            <Text
              className="text-[16px] font-geist-semibold text-on-surface"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {shipment.trackingCode || "—"}
            </Text>
            {shipment.trackingCode ? (
              <TouchableOpacity
                onPress={handleCopyTracking}
                hitSlop={8}
                accessibilityLabel="Copy tracking number"
              >
                <Ionicons
                  name="copy-outline"
                  size={22}
                  color={COLORS.onSurfaceVariant}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Hành trình của kiện hàng từ lúc gửi vào tủ đến lúc lấy ra */}
        <View className="bg-surface rounded-2xl border border-outline p-4 mb-3">
          <Text className="text-[16px] font-hanken-bold text-on-surface">
            Locker timeline
          </Text>
          <View className="flex-row justify-between mt-4">
            <Text className="text-[14px] font-hanken text-on-surface">
              Deposited
            </Text>
            <Text className="text-[14px] font-hanken text-on-surface">
              Collected
            </Text>
          </View>
          <View className="flex-row items-center my-2.5">
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <View
              className={`flex-1 h-0.5 mx-1 ${
                isPickedUp ? "bg-success" : "bg-outline"
              }`}
            />
            {isPickedUp ? (
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.success}
              />
            ) : (
              <View className="w-5 h-5 rounded-full border-2 border-outline" />
            )}
          </View>
          <View className="flex-row justify-between">
            <Text className="text-[14px] font-hanken text-on-surface-variant">
              {droppedOff || "—"}
            </Text>
            <Text className="text-[14px] font-hanken text-on-surface-variant">
              {pickedUp || "—"}
            </Text>
          </View>
        </View>

        {/* Thông tin trạm tủ nơi nhận hàng */}
        <View className="bg-surface rounded-2xl border border-outline p-4">
          <Text className="text-[16px] font-hanken-bold text-on-surface">
            Pickup details
          </Text>
          <View className="flex-row items-center mt-3">
            <View className="flex-1 mr-3">
              <Text className="text-[15px] font-hanken-bold text-on-surface">
                {shipment.buildingName || shipment.stationCode || "Smart Locker station"}
              </Text>
              {placeLine ? (
                <Text className="text-[13px] font-hanken text-on-surface-variant mt-0.5">
                  {placeLine}
                </Text>
              ) : null}
            </View>
            <Ionicons
              name="location-outline"
              size={22}
              color={COLORS.onSurfaceVariant}
            />
          </View>
        </View>
      </ScrollView>

      {/* Hành động ghim cuối màn hình */}
      <View
        className="px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <GlowButton
          title="Back to home"
          onPress={goHome}
          variant="primary"
          size="lg"
        />
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={handleReportProblem}
          className="min-h-[44px] justify-center mt-1"
        >
          <Text className="text-[15px] font-hanken-bold text-primary underline text-center">
            Report a problem
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
