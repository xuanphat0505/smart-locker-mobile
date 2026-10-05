import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "@/constants/theme";

export interface PaymentQuickRowProps {
  onPressHistory: () => void;
  onPressPricing: () => void;
}

// Hàng phím tiện ích thanh toán dạng thẻ đôi hỗ trợ tra cứu hóa đơn và biểu phí tủ thông minh
export const PaymentQuickRow: React.FC<PaymentQuickRowProps> = ({
  onPressHistory,
  onPressPricing,
}) => {
  // Xử lý chạm phím xem lịch sử hóa đơn kèm rung phản hồi nhẹ
  const handlePressHistory = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPressHistory();
  };

  // Xử lý chạm phím xem biểu phí lưu kho kèm rung phản hồi nhẹ
  const handlePressPricing = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPressPricing();
  };

  return (
    <View className="flex-row gap-2.5 mb-4">
      {/* Phím tiện ích Lịch sử hóa đơn SePay */}
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={handlePressHistory}
        className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-100 justify-between"
        style={SHADOW.card}
      >
        <View className="w-8 h-8 rounded-xl bg-slate-100 items-center justify-center mb-2.5">
          <Ionicons name="receipt-outline" size={17} color="#334155" />
        </View>
        <View>
          <Text className="text-[13px] font-hanken-extrabold text-slate-900" numberOfLines={1}>
            Billing History
          </Text>
          <Text className="text-[11px] font-geist text-slate-400 mt-0.5" numberOfLines={1}>
            SePay receipts & statements
          </Text>
        </View>
      </TouchableOpacity>

      {/* Phím tiện ích Biểu phí lưu kho */}
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={handlePressPricing}
        className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-100 justify-between"
        style={SHADOW.card}
      >
        <View className="w-8 h-8 rounded-xl bg-slate-100 items-center justify-center mb-2.5">
          <Ionicons name="pricetag-outline" size={17} color={COLORS.primary} />
        </View>
        <View>
          <Text className="text-[13px] font-hanken-extrabold text-slate-900" numberOfLines={1}>
            Storage Pricing
          </Text>
          <Text className="text-[11px] font-geist text-slate-400 mt-0.5" numberOfLines={1}>
            4-tier storage fee policy
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
