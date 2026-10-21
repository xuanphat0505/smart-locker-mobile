import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface StationDetectorBadgeProps {
  stationCode: string;
  stationName?: string;
  isNearby?: boolean;
  isScanning?: boolean;
  distanceMeters?: number | null;
  statusText?: string;
}

// Huy hiệu hiển thị mã trạm tủ kèm trạng thái nhận diện cự ly Bluetooth BLE gần nhất
export const StationDetectorBadge: React.FC<StationDetectorBadgeProps> = ({
  stationCode,
  stationName = "Smart Locker Station",
  isNearby = false,
  isScanning = false,
  distanceMeters = null,
  statusText,
}) => {
  const isOnline = isNearby || Boolean(statusText);
  const displayLabel =
    statusText ||
    (isNearby
      ? distanceMeters !== null
        ? `${distanceMeters.toFixed(1)}m`
        : "At station"
      : isScanning
      ? "Scanning BLE..."
      : "Standby");

  return (
    <View className="flex-row items-center justify-between bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200/90 mb-4">
      <View className="flex-row items-center flex-1 mr-2">
        <View className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 items-center justify-center mr-2.5">
          <Ionicons name="hardware-chip-outline" size={16} color={COLORS.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[12px] font-geist-bold text-slate-800" numberOfLines={1}>
            {stationCode}
          </Text>
          <Text className="text-[10px] font-hanken text-slate-400" numberOfLines={1}>
            {stationName}
          </Text>
        </View>
      </View>

      {/* Trạng thái kết nối hoặc phát hiện cự ly */}
      <View
        className={`flex-row items-center px-2.5 py-1 rounded-full border ${
          isOnline
            ? "bg-emerald-50 border-emerald-100"
            : isScanning
            ? "bg-slate-100 border-slate-200"
            : "bg-slate-100 border-slate-200"
        }`}
      >
        <View
          className={`w-2 h-2 rounded-full mr-1.5 ${
            isOnline ? "bg-emerald-500" : isScanning ? "bg-primary" : "bg-slate-400"
          }`}
        />
        <Text
          className={`text-[10px] font-geist-bold ${
            isOnline ? "text-emerald-700" : isScanning ? "text-primary" : "text-slate-500"
          }`}
        >
          {displayLabel}
        </Text>
      </View>
    </View>
  );
};
