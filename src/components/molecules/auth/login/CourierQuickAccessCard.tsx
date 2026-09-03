import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface CourierQuickAccessCardProps {
  onPress: () => void;
}

// Thẻ tiện ích cho phép tài xế giao hàng thao tác nhanh qua mã QR mà không cần tài khoản
export const CourierQuickAccessCard: React.FC<CourierQuickAccessCardProps> = ({
  onPress,
}) => {
  return (
    <>
      {/* Dải phân cách dành riêng cho tài xế */}
      <View className="my-5 flex-row items-center justify-between">
        <View className="h-[1px] bg-outline/40 flex-1" />
        <Text className="text-[11px] font-geist-semibold text-on-surface-subtle mx-3 tracking-wider">
          DÀNH CHO TÀI XẾ GIAO HÀNG
        </Text>
        <View className="h-[1px] bg-outline/40 flex-1" />
      </View>

      {/* Card Tiện Ích Gửi Hàng Nhanh Không Cần Tài Khoản */}
      <TouchableOpacity
        className="bg-surface rounded-xl p-4 border border-outline/70 flex-row items-center justify-between active:border-primary"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-11 h-11 rounded-lg bg-primary/15 items-center justify-center mr-3 border border-primary/30">
            <Ionicons name="qr-code-outline" size={22} color={COLORS.primary} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center mb-0.5">
              <Text className="text-[15px] font-hanken-bold text-white mr-2">
                Tài Xế Gửi Hàng
              </Text>
              <View className="bg-primary/20 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-geist-semibold text-primary">
                  KHÔNG CẦN TÀI KHOẢN
                </Text>
              </View>
            </View>
            <Text className="text-[12px] font-hanken text-on-surface-variant leading-[16px]">
              Quét mã QR trên trạm tủ để mở ngăn giao hàng ngay
            </Text>
          </View>
        </View>
        <Ionicons
          name="chevron-forward"
          size={18}
          color={COLORS.onSurfaceSubtle}
        />
      </TouchableOpacity>
    </>
  );
};
