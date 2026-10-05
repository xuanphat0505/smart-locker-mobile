import React from "react";
import { View, Text, Modal, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS } from "@/constants/theme";
import { pricingTiers } from "@/constants/bankApps";

export interface StoragePricingModalProps {
  visible: boolean;
  onClose: () => void;
}

// Hộp thoại hiển thị chi tiết chính sách biểu phí lưu kho 4 chặng của trạm tủ thông minh
export const StoragePricingModal: React.FC<StoragePricingModalProps> = ({
  visible,
  onClose,
}) => {
  // Đóng hộp thoại kèm phản hồi xúc giác nhẹ
  const handleClose = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-[32px] p-6 max-h-[85%]">
          {/* Thanh tiêu đề và nút đóng */}
          <View className="flex-row items-center justify-between pb-4 border-b border-slate-100">
            <View>
              <Text className="text-[11px] font-geist-bold uppercase tracking-wider text-primary">
                PRICING POLICY
              </Text>
              <Text className="text-[18px] font-hanken-extrabold text-slate-900 mt-0.5">
                Locker Storage Pricing
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleClose}
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center"
            >
              <Ionicons name="close" size={20} color="#475569" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} className="py-5">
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
            onPress={handleClose}
            className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center"
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              Got It
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
