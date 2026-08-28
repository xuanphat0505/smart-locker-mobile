import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { COLORS } from '@/constants/theme';

export interface SectionHeaderProps {
  title: string;
  seeAllLabel?: string;
  onSeeAll?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component tiêu đề phân đoạn hỗ trợ nút liên kết xem tất cả sử dụng Tailwind CSS
export function SectionHeader({
  title,
  seeAllLabel = 'Xem tất cả',
  onSeeAll,
  className = '',
  style,
}: SectionHeaderProps) {
  return (
    <View className={`flex-row items-center justify-between my-2.5 ${className}`} style={style}>
      <AppText variant="headline-md" color={COLORS.onSurface} className="font-bold">
        {title}
      </AppText>

      {onSeeAll ? (
        <TouchableOpacity activeOpacity={0.7} onPress={onSeeAll} className="py-1 pl-2">
          <AppText variant="label-md" color={COLORS.primary} className="text-[13px] font-semibold">
            {seeAllLabel} →
          </AppText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
