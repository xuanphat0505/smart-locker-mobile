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
        <View className="h-[1px] bg-slate-200 flex-1" />
        <Text className="text-[11px] font-geist-semibold text-slate-400 mx-3 tracking-wider">
          FOR COURIERS & CARRIERS
        </Text>
        <View className="h-[1px] bg-slate-200 flex-1" />
      </View>

      {/* Card Tiện Ích Gửi Hàng Nhanh Không Cần Tài Khoản */}
      <TouchableOpacity
        className="bg-white rounded-2xl p-4 border border-slate-200 flex-row items-center justify-between active:border-primary"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-11 h-11 rounded-xl bg-blue-50 items-center justify-center mr-3 border border-blue-100">
            <Ionicons name="qr-code-outline" size={22} color={COLORS.primary} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center mb-0.5">
              <Text className="text-[15px] font-hanken-bold text-slate-900 mr-2">
                Courier Drop-Off
              </Text>
              <View className="bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                <Text className="text-[10px] font-geist-semibold text-primary">
                  NO ACCOUNT NEEDED
                </Text>
              </View>
            </View>
            <Text className="text-[12px] font-hanken text-slate-500 leading-[16px]">
              Scan locker QR code to deposit packages instantly
            </Text>
          </View>
        </View>
        <Ionicons
          name="chevron-forward"
          size={18}
          color="#94A3B8"
        />
      </TouchableOpacity>
    </>
  );
};
