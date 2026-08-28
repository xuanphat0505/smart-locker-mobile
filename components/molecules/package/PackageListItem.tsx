import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { StatusChip } from '@/components/atoms/StatusChip';
import { COLORS, PackageStatus } from '@/constants/theme';

export interface PackageListItemProps {
  trackingNumber: string;
  route: string;
  status: PackageStatus;
  date?: string;
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component hàng hiển thị thông tin bưu phẩm trong danh sách tra cứu sử dụng Tailwind CSS
export function PackageListItem({
  trackingNumber,
  route,
  status,
  date,
  onPress,
  className = '',
  style,
}: PackageListItemProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className={`flex-row items-center py-3 border-b border-surface-container ${className}`}
      style={style}>
      <View className="w-11 h-11 rounded-md bg-primary-fixed items-center justify-center mr-3">
        <MaterialCommunityIcons
          name="package-variant-closed"
          size={22}
          color={COLORS.primary}
        />
      </View>

      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <AppText variant="label-md" color={COLORS.onSurface} className="font-bold">
            {trackingNumber}
          </AppText>
          <StatusChip status={status} size="sm" />
        </View>

        <View className="flex-row items-center justify-between">
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} numberOfLines={1} className="flex-1 mr-2">
            {route}
          </AppText>
          {date ? (
            <AppText variant="label-sm" color={COLORS.outline}>
              {date}
            </AppText>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}
