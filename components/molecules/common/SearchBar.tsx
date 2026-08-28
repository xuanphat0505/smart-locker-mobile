import React from 'react';
import { View, TextInput, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export interface SearchBarProps {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onScanPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component thanh tìm kiếm bưu phẩm có viền sắc nét tích hợp nút quét mã QR sử dụng Tailwind CSS
export function SearchBar({
  placeholder = 'Tìm kiếm bưu phẩm, mã vận đơn...',
  value,
  onChangeText,
  onFocus,
  onScanPress,
  className = '',
  style,
}: SearchBarProps) {
  return (
    <View
      className={`flex-row items-center h-[50px] bg-white border border-surface-container-high rounded-md px-3.5 my-2 ${className}`}
      style={style}>
      <Ionicons
        name="search-outline"
        size={20}
        color={COLORS.outline}
        className="mr-2"
      />

      <TextInput
        placeholder={placeholder}
        placeholderTextColor={COLORS.outline}
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        className="flex-1 h-full font-hanken text-[15px] text-on-surface"
      />

      {onScanPress ? (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onScanPress}
          className="p-1.5 ml-1.5">
          <MaterialCommunityIcons
            name="qrcode-scan"
            size={20}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
