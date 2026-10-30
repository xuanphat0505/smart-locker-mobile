import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomSheetModal } from "@/components/molecules/common";
import { COLORS } from "@/constants/theme";

export interface PaymentGuideModalProps {
  visible: boolean;
  onClose: () => void;
}

interface GuideItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}

// Các tình huống thanh toán thường gặp và cách xử lý tương ứng
const GUIDE_ITEMS: readonly GuideItem[] = [
  {
    icon: "qr-code-outline",
    title: "Pay with the QR code",
    body: "Scan the QR with your banking app. Keep the transfer content exactly as shown, it is how we match your payment to the parcel. A QR stays valid for 15 minutes.",
  },
  {
    icon: "git-compare-outline",
    title: "Transferred too little",
    body: "The amount received is kept on your invoice and the remaining balance is shown. Transfer the rest with the same content to complete the payment.",
  },
  {
    icon: "trending-up-outline",
    title: "Why did the fee change?",
    body: "The fee grows the longer a parcel stays. Money you already paid is deducted, so you only pay the difference. Open Billing History to see the current total.",
  },
  {
    icon: "cash-outline",
    title: "Transferred too much",
    body: "Extra money is not refunded automatically. Contact building management with your order code.",
  },
  {
    icon: "help-buoy-outline",
    title: "Paid but the door is still locked",
    body: "Confirmation usually takes a few seconds. If nothing changes after a minute, check Billing History and contact building management.",
  },
];

// Hộp thoại hướng dẫn cách thanh toán phí lưu kho và các tình huống chuyển thiếu, chuyển dư
export const PaymentGuideModal: React.FC<PaymentGuideModalProps> = ({
  visible,
  onClose,
}) => (
  <BottomSheetModal
    visible={visible}
    onClose={onClose}
    tag="PAYMENT GUIDE"
    title="How Payment Works"
    showCloseButton
    maxHeightClass="max-h-[85%]"
  >
    {({ dismiss }) => (
      <>
        <ScrollView showsVerticalScrollIndicator={false} className="py-2">
          {GUIDE_ITEMS.map((item) => (
            <View
              key={item.title}
              className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-100 flex-row"
            >
              <View className="w-9 h-9 rounded-xl bg-white items-center justify-center mr-3 border border-slate-100">
                <Ionicons name={item.icon} size={18} color={COLORS.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                  {item.title}
                </Text>
                <Text className="text-[12px] font-geist text-slate-500 mt-1 leading-5">
                  {item.body}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={dismiss}
          className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center mt-2"
        >
          <Text className="text-[14px] font-hanken-bold text-white">Got It</Text>
        </TouchableOpacity>
      </>
    )}
  </BottomSheetModal>
);
