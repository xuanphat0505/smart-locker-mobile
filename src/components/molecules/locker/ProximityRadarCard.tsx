import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

export interface ProximityRadarCardProps {
  isNearby: boolean;
  isBleScanning: boolean;
  verificationMethod: "BLE" | "QR" | "NONE";
  distanceMeters: number | null;
  rssi: number | null;
  targetStation: string;
}

// Thẻ hiển thị cự ly hiện diện gần của cư dân trước trạm tủ thông minh qua sóng BLE hoặc mã QR
export const ProximityRadarCard: React.FC<ProximityRadarCardProps> = ({
  isNearby,
  isBleScanning,
  verificationMethod,
  distanceMeters,
  rssi,
  targetStation,
}) => {
  return (
    <View
      className={`flex-row items-center px-3.5 py-2.5 rounded-2xl mb-4 border ${
        isNearby
          ? "bg-emerald-50/80 border-emerald-200"
          : isBleScanning
          ? "bg-slate-100/80 border-slate-300"
          : "bg-slate-100/90 border-slate-200"
      }`}
    >
      <View className="mr-2.5">
        <Ionicons
          name={
            verificationMethod === "QR"
              ? "qr-code-outline"
              : isNearby
              ? "bluetooth"
              : isBleScanning
              ? "radio-outline"
              : "location-outline"
          }
          size={18}
          color={
            isNearby ? COLORS.success : isBleScanning ? COLORS.primary : "#64748B"
          }
        />
      </View>

      <View className="flex-1">
        <Text
          className={`text-[12px] font-hanken-bold ${
            isNearby
              ? "text-emerald-800"
              : isBleScanning
              ? "text-slate-800"
              : "text-slate-700"
          }`}
        >
          {verificationMethod === "QR"
            ? "Physical QR Verified (< 1m)"
            : isNearby
            ? `In Range: ~${distanceMeters || 1.8}m (${rssi || -68} dBm)`
            : isBleScanning
            ? `Scanning BLE Beacon (${targetStation})...`
            : "Outside Proximity Range (> 3m)"}
        </Text>
        <Text className="text-[10px] font-geist text-slate-500">
          {isNearby
            ? "Physical presence verified · Ready for 1-tap unlock"
            : "Stand within 1-3m of station or scan QR code on locker"}
        </Text>
      </View>

      {isNearby && <View className="w-2 h-2 rounded-full bg-emerald-500 ml-2" />}
    </View>
  );
};
