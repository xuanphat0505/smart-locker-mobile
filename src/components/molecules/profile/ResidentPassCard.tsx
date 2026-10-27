import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS, SHADOW } from "@/constants/theme";
import { usePricingPolicy } from "@/hooks/usePayment";
import { getSubscriberFreeHours } from "@/utils/pricing";

export interface ResidentPassCardProps {
  isActive: boolean;
  expiresAt?: string;
  onPress: () => void;
}

// Thẻ đặc quyền Citibox Pass hiển thị trạng thái gói dịch vụ tháng với phong cách sáng tinh gọn
export const ResidentPassCard: React.FC<ResidentPassCardProps> = ({
  isActive,
  expiresAt,
  onPress,
}) => {
  const { policy } = usePricingPolicy();

  // Tính số ngày sử dụng còn lại của gói dịch vụ
  const calculateDaysRemaining = (dateString?: string) => {
    if (!dateString) return 0;
    const diffMs = new Date(dateString).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / (24 * 3600 * 1000)));
  };

  // Định dạng ngày hết hạn gói theo ngày tháng năm chuẩn
  const formatExpiryDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Xử lý chạm thẻ kèm rung phản hồi xúc giác nhẹ nhàng
  const handlePressCard = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const daysRemaining = calculateDaysRemaining(expiresAt);
  const isExpiringSoon = isActive && daysRemaining <= 3;

  if (isActive) {
    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePressCard}
        className="bg-white rounded-2xl p-4 mb-3 border border-slate-100"
        style={SHADOW.card}
      >
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50 items-center justify-center mr-3 border border-emerald-200/80">
              <Ionicons name="cube" size={22} color="#059669" />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] font-geist-bold uppercase tracking-wider text-emerald-700">
                CITIBOX PASS • ACTIVE
              </Text>
              <Text className="text-[15px] font-hanken-extrabold text-slate-900 mt-0.5" numberOfLines={1}>
                Resident Priority Pass
              </Text>
              <Text className="text-[11px] font-geist text-slate-500 mt-0.5" numberOfLines={1}>
                {daysRemaining} {daysRemaining === 1 ? "day" : "days"} left • Until {formatExpiryDate(expiresAt)}
              </Text>
            </View>
          </View>

          <View
            className={`px-2.5 py-1 rounded-full border flex-row items-center ${
              isExpiringSoon
                ? "bg-amber-50 border-amber-200"
                : "bg-emerald-50 border-emerald-200"
            }`}
          >
            <View
              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                isExpiringSoon ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            <Text
              className={`text-[11px] font-geist-semibold ${
                isExpiringSoon ? "text-amber-700" : "text-emerald-700"
              }`}
            >
              {isExpiringSoon ? `${daysRemaining}d left` : "ACTIVE"}
            </Text>
          </View>
        </View>

        <View className="pt-2.5 border-t border-slate-100 flex-row items-center justify-between">
          <Text className="text-[11px] font-geist text-slate-400">
            Free first {getSubscriberFreeHours({ policy })}h storage • Reduced late fee
          </Text>
          <View className="flex-row items-center">
            <Text className="text-[11px] font-geist-bold text-primary mr-0.5">
              Manage
            </Text>
            <Ionicons name="chevron-forward" size={13} color={COLORS.primary} />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePressCard}
      className="bg-white rounded-2xl p-4 mb-3 border border-slate-100"
      style={SHADOW.card}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-3">
          <View className="w-11 h-11 rounded-2xl bg-primary/10 items-center justify-center mr-3 border border-primary/20">
            <Ionicons name="cube" size={22} color={COLORS.primary} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text className="text-[10px] font-geist-bold uppercase tracking-wider text-primary mr-1.5">
                CITIBOX PASS
              </Text>
              <View className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                <Text className="text-[9px] font-geist-bold text-primary">PROMO</Text>
              </View>
            </View>
            <Text className="text-[15px] font-hanken-extrabold text-slate-900 mt-0.5" numberOfLines={1}>
              Resident Priority Pass
            </Text>
            <Text className="text-[11px] font-geist text-slate-500 mt-0.5" numberOfLines={1}>
              Free first {getSubscriberFreeHours({ policy })}h • Reduced late fee
            </Text>
          </View>
        </View>

        <View className="bg-primary px-3.5 py-2 rounded-full flex-row items-center shadow-sm">
          <Text className="text-[12px] font-hanken-extrabold text-white mr-1">
            {Math.round(policy.monthlySubscriptionFee / 1000)}k / mo
          </Text>
          <Ionicons name="arrow-forward" size={12} color="#FFFFFF" />
        </View>
      </View>
    </TouchableOpacity>
  );
};
