import React from 'react';
import { View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../atoms/AppText';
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
    <View className={`bg-surface rounded-xl p-4 my-2.5 border border-surface-container ${className}`} style={[SHADOW.level1, style]}>
      {/* Header đơn vị giao vận */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-[38px] h-[38px] rounded-md bg-primary-fixed items-center justify-center mr-2.5">
            <MaterialCommunityIcons name="truck-fast" size={20} color={COLORS.primary} />
          </View>
          <View>
            <AppText variant="label-md" className="font-bold text-on-surface">
              {carrierName}
            </AppText>
            <AppText variant="label-sm" className="text-outline">
              Mã NV: {shipperCode}
            </AppText>
          </View>
        </View>

        <View className="flex-row items-center bg-success-container px-2 py-1 rounded-full">
          <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
          <AppText variant="label-sm" color={COLORS.success}>
            SẴN SÀNG GIAO
          </AppText>
        </View>
      </View>

      <View className="h-[1px] bg-surface-container my-3.5" />

      {/* 3 Cột thống kê KPI */}
      <View className="flex-row items-center justify-around">
        <View className="flex-1 items-center">
          <AppText variant="headline-lg" color={COLORS.primary} className="font-extrabold mb-0.5">
            {deliveredToday}
          </AppText>
          <AppText variant="label-sm" className="text-on-surface-variant text-[10px] text-center">
            ĐÃ GỬI HÔM NAY
          </AppText>
        </View>

        <View className="w-[1px] h-9 bg-surface-container" />

        <View className="flex-1 items-center">
          <AppText variant="headline-lg" color={COLORS.warning} className="font-extrabold mb-0.5">
            {storedPending}
          </AppText>
          <AppText variant="label-sm" className="text-on-surface-variant text-[10px] text-center">
            ĐANG LƯU TỦ
          </AppText>
        </View>

        <View className="w-[1px] h-9 bg-surface-container" />

        <View className="flex-1 items-center">
          <AppText variant="headline-lg" color={COLORS.success} className="font-extrabold mb-0.5">
            {availableSlots}
          </AppText>
          <AppText variant="label-sm" className="text-on-surface-variant text-[10px] text-center">
            NGĂN TRỐNG
          </AppText>
        </View>
      </View>
    </View>
  );
}
