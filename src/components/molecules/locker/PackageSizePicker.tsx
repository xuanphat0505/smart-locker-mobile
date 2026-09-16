import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LockerSize } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

interface SizeOption {
  key: LockerSize;
  title: string;
  subTitle: string;
  dimension: string;
  maxWeight: string;
  iconSize: number;
}

const SIZE_OPTIONS: SizeOption[] = [
  {
    key: "S",
    title: "Cỡ Nhỏ (S)",
    subTitle: "Thư từ, phụ kiện, điện thoại",
    dimension: "15 x 30 x 12 cm",
    maxWeight: "Tối đa 2kg",
    iconSize: 22,
  },
  {
    key: "M",
    title: "Tiêu Chuẩn (M)",
    subTitle: "Giày dép, quần áo, hộp quà",
    dimension: "25 x 40 x 20 cm",
    maxWeight: "Tối đa 5kg",
    iconSize: 26,
  },
  {
    key: "L",
    title: "Cỡ Lớn (L)",
    subTitle: "Thiết bị gia dụng, vali nhỏ",
    dimension: "40 x 50 x 35 cm",
    maxWeight: "Tối đa 15kg",
    iconSize: 30,
  },
];

interface PackageSizePickerProps {
  selectedSize: LockerSize;
  onSelectSize: (size: LockerSize) => void;
  className?: string;
  style?: ViewStyle;
}

// Bộ lựa chọn kích thước gói hàng trực quan với thông số kỹ thuật chi tiết
export const PackageSizePicker: React.FC<PackageSizePickerProps> = ({
  selectedSize,
  onSelectSize,
  className = "",
  style,
}) => {
  const handleSelect = (size: LockerSize) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onSelectSize(size);
  };

  return (
    <View className={`w-full ${className}`} style={style}>
      {SIZE_OPTIONS.map((item) => {
        const isSelected = selectedSize === item.key;

        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.8}
            onPress={() => handleSelect(item.key)}
            className={`flex-row items-center justify-between bg-surface rounded-lg p-3.5 mb-2.5 border-[1.5px] ${
              isSelected ? "border-primary bg-primary/5" : "border-outline"
            }`}
            style={isSelected ? SHADOW.cardHover : undefined}
          >
            {/* Cột trái: Icon hộp và thông tin */}
            <View className="flex-row items-center flex-1">
              <View
                className={`w-12 h-12 rounded-md justify-center items-center mr-3 ${
                  isSelected ? "bg-primary" : "bg-primary/10"
                }`}
              >
                <Ionicons
                  name="cube"
                  size={item.iconSize}
                  color={isSelected ? "#FFFFFF" : COLORS.primary}
                />
              </View>

              <View className="flex-1">
                <Text
                  className={`text-[15px] font-hanken-bold mb-0.5 ${
                    isSelected ? "text-primary" : "text-on-surface"
                  }`}
                >
                  {item.title}
                </Text>
                <Text className="text-[12px] font-hanken text-on-surface-variant mb-0.5">
                  {item.subTitle}
                </Text>
                <Text className="text-[11px] font-geist text-on-surface-subtle">
                  {item.dimension} • {item.maxWeight}
                </Text>
              </View>
            </View>

            {/* Cột phải: Radio button */}
            <View
              className={`w-[22px] h-[22px] rounded-full border-2 justify-center items-center ml-2 ${
                isSelected ? "border-primary" : "border-outline"
              }`}
            >
              {isSelected && (
                <View className="w-2.5 h-2.5 rounded-full bg-primary" />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
