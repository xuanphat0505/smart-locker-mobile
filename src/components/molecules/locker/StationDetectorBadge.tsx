import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import type { StationConnectionStatus } from "@/hooks/locker/useStationHealth";
import { StationStatusDot } from "@/components/molecules/common";

interface StationDetectorBadgeProps {
  stationCode: string;
  stationName?: string;
  status?: StationConnectionStatus;
}

// Màu và nhãn hiển thị cho từng trạng thái kết nối của trạm tủ
const STATUS_STYLE: Record<
  StationConnectionStatus,
  { label: string; pill: string; text: string }
> = {
  idle: {
    label: "No station",
    pill: "bg-slate-100 border-slate-200",
    text: "text-slate-500",
  },
  checking: {
    label: "Checking...",
    pill: "bg-slate-100 border-slate-200",
    text: "text-slate-500",
  },
  online: {
    label: "Online",
    pill: "bg-emerald-50 border-emerald-100",
    text: "text-emerald-700",
  },
  maintenance: {
    label: "Maintenance",
    pill: "bg-amber-50 border-amber-100",
    text: "text-amber-700",
  },
  offline: {
    label: "Offline",
    pill: "bg-red-50 border-red-100",
    text: "text-red-700",
  },
};

// Huy hiệu hiển thị mã trạm tủ kèm trạng thái kết nối thật của trạm với máy chủ
export const StationDetectorBadge: React.FC<StationDetectorBadgeProps> = ({
  stationCode,
  stationName = "Smart Locker Station",
  status = "idle",
}) => {
  const style = STATUS_STYLE[status];

  return (
    <View className="flex-row items-center justify-between bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200/90 mb-4">
      <View className="flex-row items-center flex-1 mr-2">
        <View className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 items-center justify-center mr-2.5">
          <Ionicons name="hardware-chip-outline" size={16} color={COLORS.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[12px] font-geist-bold text-slate-800" numberOfLines={1}>
            {stationCode || "—"}
          </Text>
          <Text className="text-[10px] font-hanken text-slate-400" numberOfLines={1}>
            {stationName}
          </Text>
        </View>
      </View>

      {/* Trạng thái kết nối của trạm */}
      <View
        accessibilityLabel={`Station ${style.label}`}
        className={`flex-row items-center px-2.5 py-1 rounded-full border ${style.pill}`}
      >
        {status === "checking" ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 6, transform: [{ scale: 0.6 }] }} />
        ) : (
          <StationStatusDot status={status} className="mr-1.5" />
        )}
        <Text className={`text-[10px] font-geist-bold ${style.text}`}>
          {style.label}
        </Text>
      </View>
    </View>
  );
};
