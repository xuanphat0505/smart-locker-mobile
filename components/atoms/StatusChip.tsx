import React from 'react';
import { View, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { STATUS_COLORS, PackageStatus } from '@/constants/theme';

export interface StatusChipProps {
  status: PackageStatus;
  size?: 'sm' | 'md';
  customLabel?: string;
  className?: string;
  style?: ViewStyle;
}

// Component hiển thị nhãn trạng thái bưu phẩm dạng viên thuốc sử dụng Tailwind CSS
export function StatusChip({
  status,
  size = 'md',
  customLabel,
  className = '',
  style,
}: StatusChipProps) {
  const config = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const label = customLabel || config.label;
  const isSm = size === 'sm';

  return (
    <View
      className={`flex-row items-center rounded-full self-start ${
        isSm ? 'px-2 py-0.5' : 'px-2.5 py-1'
      } ${className}`}
      style={[{ backgroundColor: config.bg }, style]}>
      <View
        className={`rounded-full ${isSm ? 'w-1.5 h-1.5 mr-1' : 'w-1.5 h-1.5 mr-1.5'}`}
        style={{ backgroundColor: config.dot }}
      />
      <AppText
        variant="label-sm"
        color={config.text}
        uppercase
        className={isSm ? 'text-[10px] leading-3' : ''}>
        {label}
      </AppText>
    </View>
  );
}
