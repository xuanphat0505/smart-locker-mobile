import React from 'react';
import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

export type SlotStatus = 'empty' | 'occupied' | 'yours' | 'maintenance';
export type SlotSize = 'S' | 'M' | 'L';

export interface LockerSlotCellProps {
  slotNumber: string;
  size?: SlotSize;
  status: SlotStatus;
  isSelected?: boolean;
  colSpan?: 1 | 2 | 3;
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component ô ngăn tủ vật lý mô phỏng chuẩn xác kích thước và trạng thái thực tế sử dụng Tailwind CSS
export function LockerSlotCell({
  slotNumber,
  size = 'M',
  status,
  isSelected = false,
  colSpan = 1,
  onPress,
  className = '',
  style,
}: LockerSlotCellProps) {
  const isYours = status === 'yours';
  const isEmpty = status === 'empty';
  const isOccupied = status === 'occupied';
  const isMaintenance = status === 'maintenance';

  const sizeText = size === 'S' ? 'Small' : size === 'M' ? 'Medium' : 'Large';

  // Xác định chiều cao chuẩn theo cỡ ngăn
  const cellHeight = colSpan === 3 ? 70 : size === 'S' ? 82 : size === 'L' ? 116 : 96;

  // Render dạng ngăn tủ lớn trải dài toàn bộ hàng (Full Width Large Locker)
  if (colSpan === 3) {
    const isLargeSelected = isSelected || isYours;
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[{ height: cellHeight }, style]}
        className={`w-full rounded-2xl border px-4 flex-row items-center justify-between ${
          isLargeSelected
            ? 'border-primary bg-primary'
            : isEmpty
            ? 'bg-white border-surface-container-high'
            : 'bg-surface-container-low border-surface-container'
        }`}>
        {isLargeSelected ? (
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryContainer]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="absolute inset-0 rounded-2xl"
          />
        ) : null}

        <AppText
          variant="headline-md"
          color={isLargeSelected ? COLORS.onPrimary : COLORS.onSurface}
          className="text-[19px] font-extrabold">
          {slotNumber}
        </AppText>

        <View className="flex-row items-center gap-1.5">
          <AppText
            variant="label-md"
            color={isLargeSelected ? COLORS.onPrimary : COLORS.onSurface}
            className="text-[13px] font-bold">
            Large Locker
          </AppText>
          <AppText
            variant="label-sm"
            color={isLargeSelected ? COLORS.primaryFixed : COLORS.onSurfaceVariant}
            className="text-[11px]">
            {isLargeSelected ? '• Đang chọn' : isEmpty ? '• Khả dụng' : '• Đang dùng'}
          </AppText>
        </View>

        <MaterialCommunityIcons
          name="arrow-expand"
          size={18}
          color={isLargeSelected ? COLORS.onPrimary : COLORS.outline}
        />
      </TouchableOpacity>
    );
  }

  // Render trạng thái ngăn đang được chọn (Selected State nổi bật với màu đỏ cam)
  if (isSelected) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[{ height: cellHeight }, SHADOW.level2, style]}
        className={`rounded-2xl overflow-hidden border-2 border-primary my-1 ${className}`}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryContainer]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1 items-center justify-center p-2">
          <AppText
            variant="display-lg"
            color={COLORS.onPrimary}
            className="text-[24px] font-black leading-7">
            {slotNumber}
          </AppText>
          <AppText
            variant="label-sm"
            color={COLORS.primaryFixed}
            className="text-[11px] font-bold text-center mt-0.5">
            Selected • {sizeText}
          </AppText>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Render trạng thái đang bảo trì (Maintenance State với viền đứt và icon cờ lê)
  if (isMaintenance) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[{ height: cellHeight }, style]}
        className={`rounded-2xl items-center justify-center p-2 my-1 border border-dashed border-rose-300 bg-rose-50 ${className}`}>
        <MaterialCommunityIcons name="wrench" size={18} color="#e11d48" className="mb-0.5" />
        <AppText variant="headline-md" color="#e11d48" className="text-[18px] font-black">
          {slotNumber}
        </AppText>
      </TouchableOpacity>
    );
  }

  // Render trạng thái đã có hàng (Occupied State với nền xám tinh tế)
  if (isOccupied) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[{ height: cellHeight }, style]}
        className={`rounded-2xl items-center justify-center p-2 my-1 border border-surface-container bg-surface-container-low ${className}`}>
        <AppText
          variant="headline-md"
          color={COLORS.outline}
          className="text-[18px] font-extrabold text-center">
          {slotNumber}
        </AppText>
        <AppText
          variant="label-sm"
          color={COLORS.outline}
          className="text-[11px] text-center mt-0.5 font-medium">
          Occupied
        </AppText>
      </TouchableOpacity>
    );
  }

  // Render trạng thái còn trống khả dụng (Empty State nền trắng sạch)
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[{ height: cellHeight }, SHADOW.level1, style]}
      className={`rounded-2xl items-center justify-center p-2 my-1 border border-surface-container-high bg-white ${className}`}>
      <AppText
        variant="headline-md"
        color={COLORS.onSurface}
        className="text-[19px] font-black text-center">
        {slotNumber}
      </AppText>
      <AppText
        variant="label-sm"
        color={COLORS.onSurfaceVariant}
        className="text-[11px] text-center mt-0.5 font-semibold">
        {sizeText}
      </AppText>
    </TouchableOpacity>
  );
}
