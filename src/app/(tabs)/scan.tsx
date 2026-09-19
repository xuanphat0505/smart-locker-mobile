import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";

// Màn hình quét mã QR trạm tủ nhận hàng dành cho Cư Dân theo chuẩn phong cách Citibox
export default function ResidentScanScreen() {
  const router = useRouter();

  // Xử lý khi quét mã QR trạm tủ hoặc mã nhận hàng thành công
  const handleScanSuccess = (data: string, _mode: ScanMode) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    const isOtp = /^\d{6}$/.test(data.trim());
    const stationCode = data.startsWith("LK-") ? data.trim() : "LK-S101-01";
    const otp = isOtp ? data.trim() : "849201";

    router.push({
      pathname: "/locker/pickup",
      params: { id: "shp-01", otp, locker: "04", stationCode, hasQrProof: "true" },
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
