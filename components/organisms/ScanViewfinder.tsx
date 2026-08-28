import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { COLORS } from '@/constants/theme';

export interface ScanViewfinderProps {
  title?: string;
  instruction?: string;
  onClose?: () => void;
  onTorchToggle?: () => void;
  isTorchOn?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Component khung ngắm Camera quét mã vạch Barcode và QR
export function ScanViewfinder({
  title = 'Quét Mã Vận Đơn & QR Tủ',
  instruction = 'Căn chỉnh mã vạch hoặc mã QR vào giữa khung ngắm để tự động nhận diện',
  onClose,
  onTorchToggle,
  isTorchOn = false,
  className = '',
  style,
}: ScanViewfinderProps) {
  return (
    <View className={`flex-1 bg-black/65 justify-between py-6 px-5 ${className}`} style={style}>
      {/* Top Header Controls */}
      <View className="flex-row items-center justify-between">
        {onClose ? (
          <TouchableOpacity activeOpacity={0.7} onPress={onClose} className="w-11 h-11 rounded-full bg-white/20 items-center justify-center">
            <Ionicons name="close" size={24} color={COLORS.onPrimary} />
          </TouchableOpacity>
        ) : <View className="w-11" />}

        <AppText variant="headline-md" color={COLORS.onPrimary} className="text-[18px] text-center font-bold">
          {title}
        </AppText>

        {onTorchToggle ? (
          <TouchableOpacity activeOpacity={0.7} onPress={onTorchToggle} className="w-11 h-11 rounded-full bg-white/20 items-center justify-center">
            <Ionicons
              name={isTorchOn ? 'flash' : 'flash-off'}
              size={22}
              color={isTorchOn ? '#FFD700' : COLORS.onPrimary}
            />
          </TouchableOpacity>
        ) : <View className="w-11" />}
      </View>

      {/* Center Viewfinder Box */}
      <View className="items-center justify-center">
        <View className="w-[270px] h-[270px] rounded-lg relative items-center justify-center">
          {/* 4 Góc bo sáng */}
          <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-md" />
          <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-md" />
          <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-md" />
          <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-md" />

          {/* Tia laser đỏ ở giữa */}
          <View className="w-[90%] h-[2px] bg-primary" />
        </View>

        <AppText variant="body-md" color={COLORS.onPrimary} className="text-center mt-6 max-w-[280px] leading-[22px]">
          {instruction}
        </AppText>
      </View>

      {/* Bottom Hint */}
      <View className="items-center pb-2.5">
        <View className="flex-row items-center bg-white/15 px-4 py-2.5 rounded-full gap-2">
          <MaterialCommunityIcons name="barcode-scan" size={20} color={COLORS.primaryFixed} />
          <AppText variant="label-sm" color={COLORS.onPrimary} className="tracking-[0.5px]">
            HỖ TRỢ BARCODE VẬN ĐƠN & QR CODE TRẠM
          </AppText>
        </View>
      </View>
    </View>
  );
}
