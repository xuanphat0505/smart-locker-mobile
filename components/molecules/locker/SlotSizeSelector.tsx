import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { SlotSize } from './LockerSlotCell';
import { COLORS } from '@/constants/theme';

export type { SlotSize };

export interface SizeOption {
  size: SlotSize;
  title: string;
  dimension: string;
  availableCount: number;
  description: string;
}

export interface SlotSizeSelectorProps {
  selectedSize: SlotSize;
  onSelectSize: (size: SlotSize) => void;
  options?: SizeOption[];
  className?: string;
  style?: ViewStyle;
}

const DEFAULT_OPTIONS: SizeOption[] = [
  {
    size: 'S',
    title: 'Ngăn Nhỏ (S)',
    dimension: '15 × 20 × 40 cm',
    availableCount: 2,
    description: 'Thư từ, tài liệu, mỹ phẩm, phụ kiện',
  },
  {
    size: 'M',
    title: 'Ngăn Vừa (M)',
    dimension: '25 × 30 × 40 cm',
    availableCount: 1,
    description: 'Hộp giày, quần áo, thiết bị điện tử',
  },
  {
    size: 'L',
    title: 'Ngăn Lớn (L)',
    dimension: '40 × 50 × 40 cm',
    availableCount: 1,
    description: 'Đồ gia dụng, kiện hàng kích thước lớn',
  },
];

// Component lựa chọn kích thước ngăn tủ phù hợp sử dụng Tailwind CSS
export function SlotSizeSelector({
  selectedSize,
  onSelectSize,
  options = DEFAULT_OPTIONS,
  className = '',
  style,
}: SlotSizeSelectorProps) {
  return (
    <View className={`gap-2.5 my-2.5 ${className}`} style={style}>
      {options.map((opt) => {
        const isSelected = selectedSize === opt.size;
        const isOutOfStock = opt.availableCount === 0;

        return (
          <TouchableOpacity
            key={opt.size}
            activeOpacity={0.8}
            disabled={isOutOfStock}
            onPress={() => onSelectSize(opt.size)}
            className={`rounded-lg p-3.5 border-[1.5px] ${
              isSelected
                ? 'border-primary bg-primary-fixed'
                : isOutOfStock
                ? 'opacity-50 bg-surface-container-low border-surface-container'
                : 'bg-surface border-surface-container'
            }`}>
            {/* Header lựa chọn */}
            <View className="flex-row items-center justify-between mb-1.5">
              <View className="flex-row items-center">
                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-2.5 ${
                    isSelected ? 'border-primary' : 'border-outline'
                  }`}>
                  {isSelected ? <View className="w-2.5 h-2.5 rounded-full bg-primary" /> : null}
                </View>
                <AppText
                  variant="label-md"
                  color={isSelected ? COLORS.primary : COLORS.onSurface}
                  className="font-bold">
                  {opt.title}
                </AppText>
              </View>

              <View
                className={`px-2 py-0.5 rounded-full ${
                  isOutOfStock ? 'bg-error-container' : 'bg-success-container'
                }`}>
                <AppText
                  variant="label-sm"
                  color={isOutOfStock ? COLORS.error : COLORS.success}>
                  {isOutOfStock ? 'HẾT NGĂN' : `CÒN ${opt.availableCount} NGĂN`}
                </AppText>
              </View>
            </View>

            {/* Chi tiết kích thước & mô tả */}
            <View className="pl-[30px]">
              <View className="flex-row items-center mb-0.5 gap-1">
                <MaterialCommunityIcons name="cube-scan" size={16} color={COLORS.outline} />
                <AppText variant="label-sm" className="text-on-surface-variant font-semibold">
                  {opt.dimension}
                </AppText>
              </View>
              <AppText variant="label-sm" className="text-outline">
                {opt.description}
              </AppText>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
