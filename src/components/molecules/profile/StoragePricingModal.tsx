import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { usePricingPolicy } from "@/hooks/usePayment";
import { buildPricingTierCards } from "@/utils/pricing.util";
import { BottomSheetModal } from "@/components/molecules/common";

export interface StoragePricingModalProps {
  visible: boolean;
  onClose: () => void;
}

// Hộp thoại hiển thị chi tiết chính sách biểu phí lưu kho 4 chặng của trạm tủ thông minh
export const StoragePricingModal: React.FC<StoragePricingModalProps> = ({
  visible,
  onClose,
}) => {
  const pricing = usePricingPolicy();
  const pricingTiers = buildPricingTierCards(pricing);

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      tag="PRICING POLICY"
      title="Locker Storage Pricing"
      showCloseButton
      maxHeightClass="max-h-[85%]"
    >
      {({ dismiss }) => (
        <>
          <ScrollView showsVerticalScrollIndicator={false} className="py-2">
            <Text className="text-[12px] font-geist text-slate-500 mb-4 leading-5">
              Storage fees are automatically calculated from drop-off until you
              unlock the compartment. Convenient payment via VietQR SePay.
            </Text>

            {pricingTiers.map((tier, index) => (
              <View
                key={index}
                className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-100"
              >
                <View className="flex-row items-center justify-between mb-1.5">
                  <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                    {tier.range}
                  </Text>
                  <View
                    className={`px-2 py-0.5 rounded-full border ${tier.badgeColor}`}
                  >
                    <Text className="text-[10px] font-geist-semibold">
                      {tier.badge}
                    </Text>
                  </View>
                </View>

                <Text className="text-[11px] font-geist text-slate-400 mb-2">
                  {tier.title}
                </Text>

                <View className="pt-2 border-t border-slate-200/60 flex-row justify-between">
                  <View>
                    <Text className="text-[10px] font-geist text-slate-400">
                      With Citibox Pass
                    </Text>
                    <Text className="text-[12px] font-geist-bold text-primary mt-0.5">
                      {tier.feeResident}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[10px] font-geist text-slate-400">
                      Standard Account
                    </Text>
                    <Text className="text-[12px] font-geist-bold text-slate-700 mt-0.5">
                      {tier.feeNormal}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={dismiss}
            className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center mt-2"
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              Got It
            </Text>
          </TouchableOpacity>
        </>
      )}
    </BottomSheetModal>
  );
};
