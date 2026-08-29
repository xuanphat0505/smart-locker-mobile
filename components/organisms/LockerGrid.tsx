import React, { useState } from 'react';
import { View, TouchableOpacity, ViewStyle, DimensionValue } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { AppButton } from '@/components/atoms/AppButton';
import { LockerSlotCell, SlotSize, SlotStatus } from '@/components/molecules/locker';
import { COLORS, SHADOW } from '@/constants/theme';

export interface LockerGridSlot {
  id: string;
  slotNumber: string;
  size?: SlotSize;
  status: SlotStatus;
  colSpan?: 1 | 2 | 3;
}

export interface LockerGridProps {
  stationName?: string;
  locationLabel?: string;
  slots: LockerGridSlot[];
  selectedSlotId?: string;
  onSelectSlot?: (slot: LockerGridSlot) => void;
  onActionPress?: (slot: LockerGridSlot) => void;
  actionLabel?: string;
  showBottomAction?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Component ma trận sơ đồ trạm tủ 2D bất đối xứng với thanh thông tin dính đáy sử dụng Tailwind CSS
export function LockerGrid({
  stationName = 'Green Park Residence - Tower A',
  locationLabel = 'LOCATION',
  slots,
  selectedSlotId: controlledSelectedId,
  onSelectSlot,
  onActionPress,
  actionLabel = 'Assign Locker',
  showBottomAction = true,
  className = '',
  style,
}: LockerGridProps) {
  // Quản lý state ngăn đang được chọn (ưu tiên controlled prop nếu có)
  const defaultSelected = slots.find((s) => s.status === 'yours')?.id || slots.find((s) => s.slotNumber === '04')?.id;
  const [internalSelectedId, setInternalSelectedId] = useState<string | undefined>(defaultSelected);

  const activeSelectedId = controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;
  const selectedSlot = slots.find((s) => s.id === activeSelectedId);

  const selectedCount = activeSelectedId ? 1 : 0;
  const availableCount = slots.filter((s) => s.status === 'empty').length;
  const occupiedCount = slots.filter((s) => s.status === 'occupied').length;

  // Xử lý khi người dùng chạm vào một ô ngăn tủ
  const handlePressSlot = (slot: LockerGridSlot) => {
    setInternalSelectedId(slot.id);
    if (onSelectSlot) {
      onSelectSlot(slot);
    }
  };

  const getPackageSizeLabel = (size?: SlotSize) => {
    switch (size) {
      case 'S':
        return 'Small Box (< 2kg)';
      case 'L':
        return 'Large Package (< 15kg)';
      case 'M':
      default:
        return 'Standard Box (< 5kg)';
    }
  };

  return (
    <View className={`my-2 ${className}`} style={style}>
      {/* 1. Header Vị trí trạm & Legend pills trạng thái */}
      <View className="mb-3 px-1">
        <AppText
          variant="label-sm"
          color={COLORS.outline}
          className="text-[10px] tracking-wider uppercase font-bold mb-0.5">
          {locationLabel}
        </AppText>
        <AppText
          variant="headline-lg"
          color={COLORS.onSurface}
          className="text-[20px] font-extrabold leading-6">
          {stationName}
        </AppText>

        {/* Dải Legend Pills tròn */}
        <View className="flex-row items-center gap-2 mt-2.5">
          {/* Pill Đang chọn */}
          <View className="flex-row items-center bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
            <View className="w-2 h-2 rounded-full bg-primary mr-1.5" />
            <AppText variant="label-sm" color={COLORS.primary} className="text-[11px] font-bold">
              {selectedCount} Selected
            </AppText>
          </View>

          {/* Pill Còn trống */}
          <View className="flex-row items-center bg-surface-container-low px-2.5 py-1 rounded-full border border-surface-container-high">
            <View className="w-2 h-2 rounded-full bg-slate-300 mr-1.5" />
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] font-semibold">
              {availableCount} Available
            </AppText>
          </View>

          {/* Pill Đang có hàng */}
          <View className="flex-row items-center bg-surface-container-low px-2.5 py-1 rounded-full border border-surface-container-high">
            <View className="w-2 h-2 rounded-full bg-slate-500 mr-1.5" />
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] font-semibold">
              {occupiedCount} Occupied
            </AppText>
          </View>
        </View>
      </View>

      {/* 2. Thẻ Card chứa khung ma trận tủ */}
      <View
        className="bg-white rounded-3xl p-4 border border-surface-container-high"
        style={SHADOW.level1}>
        {/* Header trong card */}
        <View className="flex-row items-center justify-between mb-3 px-1">
          <AppText variant="headline-md" color={COLORS.onSurface} className="text-[18px] font-extrabold">
            Select Locker
          </AppText>
          <TouchableOpacity activeOpacity={0.7} className="flex-row items-center gap-1">
            <Ionicons name="map-outline" size={14} color={COLORS.primary} />
            <AppText variant="label-sm" color={COLORS.primary} className="text-[12px] font-bold">
              Map View
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Lưới các ngăn tủ theo layout 3 cột bất đối xứng */}
        <View className="flex-row flex-wrap justify-between">
          {slots.map((slot) => {
            const isSelected = activeSelectedId === slot.id;
            const colSpan = slot.colSpan || (slot.size === 'L' ? 3 : 1);

            // Tính toán độ rộng cột trong lưới 3 phần
            const widthStyle: { width: DimensionValue } =
              colSpan === 3
                ? { width: '100%' }
                : colSpan === 2
                ? { width: '65.5%' }
                : { width: '31.5%' };

            return (
              <View key={slot.id} style={widthStyle} className="mb-3.5">
                <LockerSlotCell
                  slotNumber={slot.slotNumber}
                  size={slot.size}
                  status={slot.status}
                  isSelected={isSelected}
                  colSpan={colSpan}
                  onPress={() => handlePressSlot(slot)}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* 3. Thanh tóm tắt ngăn đang chọn và nút kích hoạt (Bottom Summary Action Sheet) */}
      {showBottomAction && selectedSlot ? (
        <View
          className="bg-white rounded-3xl p-4 mt-3 border border-surface-container-high"
          style={SHADOW.level2}>
          <View className="flex-row items-center justify-between mb-3.5">
            <View>
              <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] font-bold uppercase tracking-wider">
                Selected
              </AppText>
              <View className="flex-row items-center gap-2 mt-0.5">
                <AppText variant="headline-md" color={COLORS.onSurface} className="text-[18px] font-black">
                  Locker {selectedSlot.slotNumber}
                </AppText>
                <View className="bg-surface-container px-2 py-0.5 rounded-md">
                  <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[10px] font-extrabold uppercase">
                    {selectedSlot.size === 'S' ? 'SMALL' : selectedSlot.size === 'L' ? 'LARGE' : 'MEDIUM'}
                  </AppText>
                </View>
              </View>
            </View>

            <View className="items-end">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] font-bold uppercase tracking-wider">
                Package Size
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurface} className="text-[13px] font-bold mt-0.5">
                {getPackageSizeLabel(selectedSlot.size)}
              </AppText>
            </View>
          </View>

          {/* Nút hành động chính */}
          <AppButton
            variant="primary"
            label={actionLabel}
            icon={<MaterialCommunityIcons name="lock" size={18} color={COLORS.onPrimary} />}
            onPress={() => onActionPress && onActionPress(selectedSlot)}
          />
        </View>
      ) : null}
    </View>
  );
}
