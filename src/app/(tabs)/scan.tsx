import React, { useEffect } from "react";
import { View, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import { useLockerStore } from "@/store/useLockerStore";
import { DYNAMIC_QR_REQUIRED_MESSAGE, parseLockerQr } from "@/utils/normalize";

// Màn hình quét mã QR trạm tủ nhận hàng trực tiếp dành cho Cư Dân theo phong cách Citibox
export default function ResidentScanScreen() {
  const router = useRouter();
  const shipments = useLockerStore((state) => state.shipments);
  const fetchMyPackages = useLockerStore((state) => state.fetchMyPackages);

  useEffect(() => {
    fetchMyPackages();
  }, [fetchMyPackages]);

  // Xử lý khi camera giải mã thành công chuỗi dữ liệu mã QR trạm tủ
  const handleScanSuccess = (rawData: string, _mode: ScanMode) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Heavy);

    const { stationCode, token } = parseLockerQr(rawData);

    // QR cố định chỉ dùng cho shipper chọn trạm, cư dân bắt buộc quét QR động để chứng minh đang ở trạm
    if (!token) {
      Alert.alert("Scan the locker screen", DYNAMIC_QR_REQUIRED_MESSAGE, [
        { text: "OK", style: "cancel" },
      ]);
      return;
    }

    // Tìm kiếm các kiện hàng của cư dân đang chờ lấy tại trạm tủ vừa quét
    const matchingShipments = shipments.filter((s) => {
      const sStation = (s.stationCode || "").toUpperCase();
      const isStationMatch =
        sStation === stationCode || (!sStation && stationCode.startsWith("LK-"));
      const isPending =
        s.status === "WAITING_FOR_PICKUP" ||
        s.status === "ready" ||
        (!s.pickedUpAt && s.status !== "PICKED_UP" && s.status !== "delivered");
      return isStationMatch && isPending;
    });

    if (matchingShipments.length === 0) {
      Alert.alert(
        "Parcel not found",
        `You have no parcels waiting for pickup at locker station ${stationCode}. Please check again.`,
        [{ text: "Close", style: "cancel" }],
      );
      return;
    }

    // Tự động chọn kiện hàng đầu tiên tại trạm này và chuyển sang màn hình nhận hàng
    const targetShipment = matchingShipments[0];
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: targetShipment.id,
        otp: targetShipment.otpCode,
        locker: targetShipment.lockerCode,
        box: targetShipment.boxNumber ? String(targetShipment.boxNumber) : undefined,
        stationCode,
        hasQrProof: "true",
        qrToken: token,
      },
    });
  };

  return (
    <View className="flex-1 bg-black">
      {/* Lớp phủ camera scanner phong cách Citibox */}
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={() => router.back()}
        onManualInputPress={() => router.push("/locker/enter-pin")}
      />
    </View>
  );
}
