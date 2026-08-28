import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { StatusChip } from '@/components/atoms/StatusChip';
import { AppButton } from '@/components/atoms/AppButton';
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

// Component thẻ hiển thị bưu phẩm chi tiết với thanh tiến trình Stepper tinh gọn sử dụng Tailwind CSS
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
  const isStored = status === 'ready' || status === 'delivered' || status === 'expired';
  const isDelivered = status === 'delivered';

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      className={`bg-white rounded-xl p-4 my-2 border border-surface-container-high ${className}`}
      style={[SHADOW.level1, style]}>
      {/* Header mã vận đơn và chip trạng thái */}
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

      {/* Thông tin trạm gửi và vị trí nhận */}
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

      {/* Thanh tiến trình Stepper giao nhận bưu phẩm tinh gọn */}
      <View className="bg-surface-container-low rounded-xl p-3 mt-3 border border-surface-container">
        {/* Hàng Nodes và đường kết nối */}
        <View className="flex-row items-center">
          {/* Mốc 1: Đã gửi */}
          <View className="w-5 h-5 rounded-full bg-primary items-center justify-center">
            <Ionicons name="checkmark" size={12} color="#ffffff" />
          </View>

          {/* Đường nối 1-2 */}
          <View
            className={`flex-1 h-[2.5px] mx-1.5 rounded-full ${
              isStored ? 'bg-primary' : 'bg-surface-container-highest'
            }`}
          />

          {/* Mốc 2: Đang lưu tủ */}
          <View
            className={`w-5 h-5 rounded-full items-center justify-center ${
              status === 'ready'
                ? 'bg-primary border-2 border-primary-fixed'
                : isDelivered
                ? 'bg-primary'
                : 'bg-surface-container border border-surface-container-highest'
            }`}>
            {status === 'ready' ? (
              <View className="w-1.5 h-1.5 rounded-full bg-white" />
            ) : isDelivered ? (
              <Ionicons name="checkmark" size={12} color="#ffffff" />
            ) : (
              <View className="w-1.5 h-1.5 rounded-full bg-outline" />
            )}
          </View>

          {/* Đường nối 2-3 */}
          <View
            className={`flex-1 h-[2.5px] mx-1.5 rounded-full ${
              isDelivered ? 'bg-success' : 'bg-surface-container-highest'
            }`}
          />

          {/* Mốc 3: Đã nhận */}
          <View
            className={`w-5 h-5 rounded-full items-center justify-center ${
              isDelivered
                ? 'bg-success'
                : 'bg-surface-container border border-surface-container-highest'
            }`}>
            {isDelivered ? (
              <Ionicons name="checkmark" size={12} color="#ffffff" />
            ) : (
              <View className="w-1.5 h-1.5 rounded-full bg-outline" />
            )}
          </View>
        </View>

        {/* Hàng nhãn chữ duy nhất — gọn gàng và không trùng lặp */}
        <View className="flex-row justify-between mt-1.5">
          <View className="w-20 items-start">
            <AppText
              variant="label-sm"
              color={COLORS.onSurface}
              className="text-[11px] font-semibold">
              Đã gửi
            </AppText>
          </View>

          <View className="w-24 items-center">
            <AppText
              variant="label-sm"
              color={status === 'ready' ? COLORS.primary : isDelivered ? COLORS.onSurface : COLORS.outline}
              className={`text-[11px] ${status === 'ready' ? 'font-bold' : 'font-semibold'}`}>
              Đang lưu tủ
            </AppText>
          </View>

          <View className="w-20 items-end">
            <AppText
              variant="label-sm"
              color={isDelivered ? COLORS.success : COLORS.outline}
              className={`text-[11px] ${isDelivered ? 'font-bold' : 'font-normal'}`}>
              Đã nhận
            </AppText>
          </View>
        </View>
      </View>

      {/* Nút hành động mở tủ hoặc thao tác */}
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
