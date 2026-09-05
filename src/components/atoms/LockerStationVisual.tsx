import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOW } from '@/constants/theme';

interface LockerStationVisualProps {
  activeSlot?: string | number;
  carrier?: string;
}

// Khung đồ họa mô phỏng vị trí ngăn tủ đang được kích hoạt mở
export const LockerStationVisual: React.FC<LockerStationVisualProps> = ({
  activeSlot = '01',
  carrier = 'Shopee Express',
}) => {
  return (
    <View
      className="bg-surface rounded-2xl p-5 border border-outline items-center my-2"
      style={SHADOW.card}
    >
      <View className="flex-row items-center justify-between w-full mb-3">
        <View className="flex-row items-center">
          <Ionicons name="hardware-chip-outline" size={14} color={COLORS.primary} />
          <Text className="text-[12px] font-geist-semibold text-primary ml-1.5 uppercase">
            {carrier}
          </Text>
        </View>
        <View className="bg-primary/10 border border-primary/30 px-2 py-0.5 rounded-full">
          <Text className="text-[10px] font-geist-bold text-primary">
            NGĂN #{activeSlot}
          </Text>
        </View>
      </View>

      {/* Lưới mô phỏng ngăn tủ */}
      <View className="w-full bg-background rounded-xl p-3 border border-outline-variant flex-row flex-wrap justify-between">
        {[1, 2, 3, 4, 5, 6].map((num) => {
          const isActive = String(num).padStart(2, '0') === String(activeSlot).padStart(2, '0') || String(num) === String(activeSlot);
          return (
            <View
              key={num}
              className={`w-[30%] h-12 rounded-lg justify-center items-center mb-2 border ${
                isActive
                  ? 'bg-primary/20 border-primary'
                  : 'bg-surface border-outline'
              }`}
            >
              <Text
                className={`text-[12px] font-geist-bold ${
                  isActive ? 'text-primary' : 'text-on-surface-subtle'
                }`}
              >
                #{String(num).padStart(2, '0')}
              </Text>
              {isActive && (
                <View className="w-1.5 h-1.5 rounded-full bg-primary mt-0.5" />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};
