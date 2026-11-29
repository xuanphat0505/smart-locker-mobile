import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "@/constants/theme";
import type {
  AssistantParcel,
  AssistantParcelStatus,
} from "@/types/assistant.interface";

interface ParcelCardProps {
  parcel: AssistantParcel;
}

// Nhãn và màu chấm trạng thái, màu chỉ mang ý nghĩa trạng thái
const STATUS_META: Record<
  AssistantParcelStatus,
  { label: string; color: string }
> = {
  READY: { label: "Ready", color: COLORS.success },
  EXPIRING: { label: "Expiring", color: COLORS.warning },
  WAITING: { label: "Waiting", color: COLORS.onSurfaceSubtle },
};

// Thẻ kiện hàng trong khung chat, điểm nhấn duy nhất của màn hình với nhãn số ngăn bằng chữ Geist
export const ParcelCard: React.FC<ParcelCardProps> = React.memo(
  ({ parcel }) => {
    const status = STATUS_META[parcel.status];

    return (
      <View
        accessible
        accessibilityLabel={`Box ${parcel.boxLabel}, ${parcel.carrier}, ${status.label}, ${parcel.detail}`}
        className="bg-surface rounded-md border border-outline p-4"
      >
        <View className="flex-row items-center justify-between">
          {/* Nhãn số ngăn tủ, dấu riêng của sản phẩm */}
          <View className="h-8 px-3 rounded-sm border border-outline bg-surface-highlight justify-center">
            <Text className="text-[15px] font-geist-semibold text-on-surface">
              {parcel.boxLabel}
            </Text>
          </View>

          <View className="flex-row items-center">
            <View
              className="w-2 h-2 rounded-full mr-2"
              style={{ backgroundColor: status.color }}
            />
            <Text className="text-[13px] font-geist text-on-surface-variant">
              {status.label}
            </Text>
          </View>
        </View>

        <Text className="text-[15px] font-hanken text-on-surface mt-3">
          {parcel.carrier}
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant mt-1">
          {parcel.detail}
        </Text>
      </View>
    );
  },
);

ParcelCard.displayName = "ParcelCard";
