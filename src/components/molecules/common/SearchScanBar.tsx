import React from "react";
import { View, TextInput, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";

interface SearchScanBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onScanPress: () => void;
  placeholder?: string;
  className?: string;
  style?: ViewStyle;
}

// Thanh tìm kiếm mã bưu phẩm dùng chung tích hợp nút quét camera trực tiếp
export const SearchScanBar: React.FC<SearchScanBarProps> = ({
  value,
  onChangeText,
  onScanPress,
  placeholder = "Enter tracking number or parcel...",
  className = "",
  style,
}) => {
  const handleScanPress = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onScanPress();
  };

  const handleClear = () => {
    onChangeText("");
  };

  return (
    <View
      className={`flex-row items-center bg-surface-elevated rounded-lg px-3.5 h-[52px] border border-outline ${className}`}
      style={style}
    >
      {/* Icon kính lúp tìm kiếm */}
      <Ionicons
        name="search-outline"
        size={20}
        color={COLORS.onSurfaceSubtle}
        className="mr-2.5"
      />

      {/* Trường nhập liệu mã đơn */}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.onSurfaceSubtle}
        className="flex-1 text-[14px] font-hanken text-white h-full ml-2"
        cursorColor={COLORS.primary}
        autoCapitalize="characters"
      />

      {/* Nút xóa nhanh nếu có nội dung */}
      {value.length > 0 && (
        <TouchableOpacity onPress={handleClear} className="p-1 mr-1.5">
          <Ionicons
            name="close-circle"
            size={18}
            color={COLORS.onSurfaceSubtle}
          />
        </TouchableOpacity>
      )}

      {/* Nút mở Camera quét Barcode/QR */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleScanPress}
        className="w-9 h-9 rounded-md bg-primary/15 justify-center items-center"
      >
        <Ionicons name="barcode-outline" size={20} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
};
