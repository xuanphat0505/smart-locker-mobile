import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { AppText } from '../atoms/AppText';
import { StatusChip } from '../atoms/StatusChip';
import { AppButton } from '../atoms/AppButton';
import { COLORS, SHADOW, PackageStatus } from '@/constants/theme';

export interface PackageCardProps {
  trackingNumber: string;
  status: PackageStatus;
  origin: string;
  destination: string;
  sentAt: string;
  otp?: string;
  onPress?: () => void;
  onActionPress?: () => void;
  actionLabel?: string;
  className?: string;
  style?: ViewStyle;
}

// Component thẻ hiển thị bưu phẩm chi tiết với màu sắc hài hòa sử dụng Tailwind CSS
export function PackageCard({
  trackingNumber,
  status,
  origin,
  destination,
  sentAt,
  otp,
  onPress,
  onActionPress,
  actionLabel = 'Xem chi tiết & Mở tủ',
  className = '',
  style,
}: PackageCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      className={`bg-white rounded-xl p-4 my-2 border border-surface-container-high ${className}`}
      style={[SHADOW.level1, style]}>
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View>
          <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] tracking-wider uppercase font-semibold">
            MÃ VẬN ĐƠN
          </AppText>
          <AppText variant="headline-md" color={COLORS.onSurface} className="text-[18px] font-bold mt-0.5">
            {trackingNumber}
          </AppText>
        </View>
        <StatusChip status={status} size="md" />
      </View>

      <View className="h-[1px] bg-surface-container my-3" />

      {/* Origin & Destination */}
      <View className="flex-row justify-between">
        <View className="flex-1 mr-2">
          <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] tracking-wider uppercase font-semibold">
            GỬI TỪ TRẠM
          </AppText>
          <AppText variant="body-md" color={COLORS.onSurface} numberOfLines={1} className="text-[14px] font-bold my-0.5">
            {origin}
          </AppText>
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
            {sentAt}
          </AppText>
        </View>

        <View className="flex-1 items-end">
          <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] tracking-wider uppercase font-semibold">
            VỊ TRÍ NHẬN
          </AppText>
          <AppText variant="body-md" color={COLORS.onSurface} numberOfLines={1} className="text-[14px] font-bold my-0.5">
            {destination}
          </AppText>
          {otp ? (
            <AppText variant="label-sm" color={COLORS.primary} className="text-[12px] font-bold">
              OTP: {otp}
            </AppText>
          ) : (
            <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-semibold">
              Sẵn sàng lấy
            </AppText>
          )}
        </View>
      </View>

      {/* Progress timeline visual */}
      <View className="flex-row items-center justify-between mt-3 mb-1 px-2">
        <View className="w-2.5 h-2.5 rounded-full bg-primary" />
        <View className="flex-1 h-[1px] border border-dashed border-surface-container-highest mx-1.5" />
        <View
          className={`w-2.5 h-2.5 rounded-full ${
            status === 'in-transit' ? 'bg-primary' : 'bg-success'
          }`}
        />
        <View className="flex-1 h-[1px] border border-dashed border-surface-container-highest mx-1.5" />
        <View
          className={`w-2.5 h-2.5 rounded-full ${
            status === 'delivered' ? 'bg-success' : 'bg-surface-container-highest'
          }`}
        />
      </View>

      {/* Action Button */}
      {onActionPress ? (
        <View className="mt-3">
          <AppButton
            variant="primary"
            label={actionLabel}
            onPress={onActionPress}
          />
        </View>
      ) : null}
    </TouchableOpacity>
  );
}
