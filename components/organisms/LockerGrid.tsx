import React from "react";
import { View, ViewStyle } from "react-native";
import { AppText } from "@/components/atoms/AppText";
import { LockerSlotCell } from "@/components/molecules/locker";
import { COLORS, SHADOW } from "@/constants/theme";
import type { SlotSize, SlotStatus } from "@/components/molecules/locker";

export interface LockerGridSlot {
  id: string;
  slotNumber: string;
  size?: SlotSize;
  status: SlotStatus;
}

export interface LockerGridProps {
  stationName?: string;
  slots: LockerGridSlot[];
  onSelectSlot?: (slot: LockerGridSlot) => void;
  className?: string;
  style?: ViewStyle;
}

// Component ma trận bản đồ trực quan 2D hiển thị các ngăn tủ sử dụng Tailwind CSS
export function LockerGrid({
  stationName = "Trạm Tủ Chung Cư Green Park - Sảnh A",
  slots,
  onSelectSlot,
  className = "",
  style,
}: LockerGridProps) {
  const emptyCount = slots.filter((s) => s.status === "empty").length;
  const yoursCount = slots.filter((s) => s.status === "yours").length;

  return (
    <View
      className={`bg-white rounded-xl p-4 my-3 border border-surface-container-high ${className}`}
      style={[SHADOW.level1, style]}
    >
      {/* Header trạng thái trạm */}
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-2">
          <AppText
            variant="headline-md"
            color={COLORS.onSurface}
            numberOfLines={1}
            className="text-[17px] leading-5 font-bold"
          >
            {stationName}
          </AppText>
          <AppText
            variant="label-sm"
            color={COLORS.onSurfaceVariant}
            className="mt-0.5"
          >
            Tổng số {slots.length} ngăn •{" "}
            <AppText
              variant="label-sm"
              color={COLORS.success}
              className="font-bold"
            >
              Trống {emptyCount} ngăn
            </AppText>
          </AppText>
        </View>

        {yoursCount > 0 ? (
          <View className="flex-row items-center bg-success-container px-2 py-1 rounded-full border border-emerald-200">
            <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
            <AppText
              variant="label-sm"
              color={COLORS.success}
              uppercase
              className="font-bold"
            >
              Có {yoursCount} đơn
            </AppText>
          </View>
        ) : null}
      </View>

      <View className="h-[1px] bg-surface-container my-3" />

      {/* Lưới các ngăn tủ 4 cột */}
      <View className="flex-row flex-wrap -mx-1">
        {slots.map((slot) => (
          <View key={slot.id} className="w-1/4 p-1">
            <LockerSlotCell
              slotNumber={slot.slotNumber}
              size={slot.size || "M"}
              status={slot.status}
              onPress={() => onSelectSlot && onSelectSlot(slot)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
