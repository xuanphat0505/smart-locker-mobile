import React from 'react';
import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/atoms/AppText';
import { COLORS } from '@/constants/theme';

export type SlotStatus = 'empty' | 'occupied' | 'yours' | 'maintenance';
export type SlotSize = 'S' | 'M' | 'L';

export interface LockerSlotCellProps {
  slotNumber: string;
  size?: SlotSize;
  status: SlotStatus;
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component mô phỏng 1 ô ngăn tủ vật lý trong trạm tủ Smart Locker sử dụng Tailwind CSS
export function LockerSlotCell({
  slotNumber,
  size = 'M',
  status,
  onPress,
  className = '',
  style,
}: LockerSlotCellProps) {
  const isYours = status === 'yours';
  const isEmpty = status === 'empty';
  const isOccupied = status === 'occupied';
  const isMaintenance = status === 'maintenance';

  const getHeightClass = () => {
    switch (size) {
      case 'S':
        return 'h-[72px]';
      case 'L':
        return 'h-[136px]';
      case 'M':
      default:
        return 'h-[96px]';
    }
  };

  // Render icon đại diện trạng thái của ngăn tủ
  const renderIcon = () => {
    if (isYours) {
      return <MaterialCommunityIcons name="lock-open-variant" size={24} color={COLORS.onPrimary} />;
    }
    if (isOccupied) {
      return <MaterialCommunityIcons name="lock" size={20} color={COLORS.outline} />;
    }
    if (isMaintenance) {
      return <MaterialCommunityIcons name="wrench" size={20} color={COLORS.warning} />;
    }
    return <MaterialCommunityIcons name="cube-outline" size={20} color="#94a3b8" />;
  };

  const statusLabel = isYours ? 'CỦA BẠN' : isEmpty ? 'TRỐNG' : isOccupied ? 'CÓ HÀNG' : 'BẢO TRÌ';
  const statusColorClass = isYours ? 'text-on-primary' : 'text-on-surface-variant';
  const heightClass = getHeightClass();

  const innerContent = (
    <View className="flex-1 p-2 justify-between">
      <View className="flex-row items-center justify-between">
        <AppText
          variant="label-sm"
          className={`font-bold ${statusColorClass}`}>
          {slotNumber}
        </AppText>
        <AppText
          variant="label-sm"
          className={`text-[10px] ${isYours ? 'text-primary-fixed' : 'text-outline'}`}>
          {size}
        </AppText>
      </View>

      <View className="items-center justify-center my-0.5">{renderIcon()}</View>

      <AppText
        variant="label-sm"
        className={`text-[10px] text-center font-semibold ${statusColorClass}`}>
        {statusLabel}
      </AppText>
    </View>
  );

  if (isYours) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        className={`rounded-md overflow-hidden border border-primary ${heightClass} ${className}`}
        style={style}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryContainer]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1">
          {innerContent}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const bgClass = isMaintenance
    ? 'bg-warning-container border-amber-200'
    : isEmpty
    ? 'bg-slate-50 border-slate-200'
    : 'bg-slate-100 border-slate-200';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className={`rounded-md overflow-hidden border ${bgClass} ${heightClass} ${className}`}
      style={style}>
      {innerContent}
    </TouchableOpacity>
  );
}
