import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";
import { usePricingPolicy } from "@/hooks/usePayment";
import { buildComparisonItems } from "@/utils/pricing";
// Bảng so sánh quyền lợi và bài toán chi phí giữa tài khoản thường và Citibox Pass
export const SubscriptionBenefitsList: React.FC = () => {
  const pricing = usePricingPolicy();
  const comparisonItems = buildComparisonItems(pricing);

  return (
    <View
      className="bg-white rounded-2xl p-3 border border-slate-100 mb-3"
      style={SHADOW.card}
    >
      <View className="mb-4">
        <Text className="text-[11px] font-geist-bold text-slate-400 uppercase tracking-wider">
          VALUE COMPARISON
        </Text>
        <Text className="text-[16px] font-hanken-extrabold text-slate-900 mt-0.5">
          Benefits Comparison
        </Text>
      </View>

      {/* Tiêu đề 2 cột đối chiếu */}
      <View className="flex-row items-center pb-2.5 border-b border-slate-100">
        <View className="flex-1">
          <Text className="text-[11px] font-geist text-slate-400">
            Features
          </Text>
        </View>
        <View className="w-24 items-center">
          <Text className="text-[11px] font-geist text-slate-500">
            Standard
          </Text>
        </View>
        <View className="w-28 items-center bg-primary/10 py-1 rounded-lg border border-primary/20">
          <Text className="text-[11px] font-geist-bold text-primary">
            Citibox Pass
          </Text>
        </View>
      </View>

      {/* Danh sách các tiêu chí so sánh */}
      {comparisonItems.map((item, index) => (
        <View
          key={item.feature}
          className={`flex-row items-center py-3.5 ${
            index < comparisonItems.length - 1
              ? "border-b border-slate-100"
              : ""
          }`}
        >
          <View className="flex-1 pr-2">
            <Text className="text-[13px] font-hanken-bold text-slate-800">
              {item.feature}
            </Text>
          </View>

          <View className="w-24 items-center">
            <Text className="text-[12px] font-geist text-slate-400 text-center">
              {item.standard}
            </Text>
          </View>

          <View className="w-28 items-center">
            <Text
              className="text-[12px] font-geist-bold text-center text-primary"
            >
              {item.pass}
            </Text>
          </View>
        </View>
      ))}

      {/* Lời khuyên tối ưu chi phí */}
      <View className="mt-3 pt-3 border-t border-slate-100 flex-row items-center">
        <Ionicons name="bulb-outline" size={16} color={COLORS.accent} />
        <Text className="text-[11px] font-geist text-slate-500 ml-2 flex-1 leading-4">
          Residents receiving 2+ parcels per week save over 30% compared to
          standard pay-per-use fees.
        </Text>
      </View>
    </View>
  );
};
