import React from 'react';
import { View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

export interface ShipperKpiProps {
  deliveredToday: number;
  storedPending: number;
  availableSlots: number;
  carrierName?: string;
  shipperCode?: string;
  className?: string;
  style?: ViewStyle;
}

// Component thẻ thống kê chỉ số KPI giao hàng trong ngày của Shipper sử dụng Tailwind CSS
export function ShipperKpiCard({
  deliveredToday = 12,
  storedPending = 2,
  availableSlots = 6,
  carrierName = 'GHTK Express',
  shipperCode = '#GH-8829',
  className = '',
  style,
}: ShipperKpiProps) {
  return (
    <View className={`bg-white rounded-xl p-3.5 my-2 border border-surface-container-high ${className}`} style={[SHADOW.level1, style]}>
      {/* Header đơn vị giao vận */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-9 h-9 rounded-lg bg-primary-fixed items-center justify-center mr-2.5">
            <MaterialCommunityIcons name="truck-fast" size={18} color={COLORS.primary} />
          </View>
          <View>
            <AppText variant="label-md" color={COLORS.onSurface} className="font-bold text-[13px]">
              {carrierName}
            </AppText>
            <AppText variant="label-sm" color={COLORS.outline} className="text-[11px]">
              Mã NV: {shipperCode}
            </AppText>
          </View>
        </View>

        <View className="flex-row items-center bg-success-container px-2.5 py-1 rounded-full border border-emerald-200">
          <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
          <AppText variant="label-sm" color={COLORS.success} className="font-semibold text-[11px]">
            Sẵn sàng giao
          </AppText>
        </View>
      </View>

      <View className="h-[1px] bg-surface-container my-3" />

      {/* 3 Cột thống kê KPI */}
      <View className="flex-row items-center justify-around">
        <View className="flex-1 items-center">
          <AppText variant="headline-md" color={COLORS.primary} className="text-[20px] font-bold">
            {deliveredToday}
          </AppText>
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
            Đã gửi hôm nay
          </AppText>
        </View>

        <View className="w-[1px] h-7 bg-surface-container" />

        <View className="flex-1 items-center">
          <AppText variant="headline-md" color={COLORS.warning} className="text-[20px] font-bold">
            {storedPending}
          </AppText>
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
            Đang lưu tủ
          </AppText>
        </View>

        <View className="w-[1px] h-7 bg-surface-container" />

        <View className="flex-1 items-center">
          <AppText variant="headline-md" color={COLORS.success} className="text-[20px] font-bold">
            {availableSlots}
          </AppText>
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
            Ngăn trống
          </AppText>
        </View>
      </View>
    </View>
  );
}
