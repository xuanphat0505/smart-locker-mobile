import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { paymentApi } from "@/apis/paymentApi";
import { COLORS } from "@/constants/theme";
import { BottomSheetModal } from "@/components/molecules/common";
import { formatCurrency, formatDateTime } from "@/utils/format";

export interface PaymentHistoryModalProps {
  visible: boolean;
  onClose: () => void;
}

// Hộp thoại hiển thị lịch sử hóa đơn và các giao dịch thanh toán qua cổng SePay của cư dân
export const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  visible,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState<any[]>([]);

  // Tải danh sách các giao dịch thanh toán của cư dân từ máy chủ
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await paymentApi.getMyPayments();
      setPayments(Array.isArray(data) ? data : []);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  // Tự động tải lại lịch sử mỗi khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      fetchHistory();
    }
  }, [visible]);

  // Chuyển đổi mã loại thanh toán sang tên hiển thị thân thiện
  const getPaymentTypeName = (type?: string) => {
    switch (type) {
      case "MONTHLY_SUBSCRIPTION":
        return "Citibox Resident Pass";
      case "OVERDUE_PICKUP":
        return "Parcel Overdue Fee";
      case "STORAGE_EXTENSION":
        return "Locker Storage Extension";
      default:
        return "Service Payment";
    }
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      tag="PAYMENT RECEIPTS"
      title="Payment Receipts"
      showCloseButton
      maxHeightClass="max-h-[85%]"
    >
      {({ dismiss }) => (
        <>
          {loading ? (
            <View className="py-16 items-center justify-center">
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text className="text-[13px] font-geist text-slate-400 mt-3">
                Loading transaction history...
              </Text>
            </View>
          ) : payments.length === 0 ? (
            <View className="py-16 items-center justify-center">
              <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-3">
                <Ionicons name="receipt-outline" size={28} color="#94A3B8" />
              </View>
              <Text className="text-[15px] font-hanken-extrabold text-slate-800">
                No payment receipts yet
              </Text>
              <Text className="text-[12px] font-geist text-slate-400 mt-1 text-center px-6">
                Receipts for monthly passes and locker storage fees will automatically appear here.
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} className="py-2">
              {payments.map((item, index) => {
                const isPaid = item.status === "PAID";
                return (
                  <View
                    key={item._id || index}
                    className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-100"
                  >
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                        {getPaymentTypeName(item.paymentType)}
                      </Text>
                      <Text className="text-[15px] font-hanken-extrabold text-slate-900">
                        {formatCurrency(item.amount)}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between mt-1">
                      <Text className="text-[11px] font-geist text-slate-400">
                        Order #{item.orderCode}
                      </Text>
                      <View
                        className={`px-2 py-0.5 rounded-full border ${
                          isPaid
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-amber-50 border-amber-200"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-geist-semibold ${
                            isPaid ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {isPaid ? "PAID" : "PENDING"}
                        </Text>
                      </View>
                    </View>

                    <View className="pt-2 mt-2 border-t border-slate-200/60 flex-row justify-between items-center">
                      <Text className="text-[11px] font-geist text-slate-400">
                        {formatDateTime(item.paidAt || item.createdAt) || "N/A"}
                       </Text>
                      {item.sepayTransactionId ? (
                        <Text className="text-[10px] font-geist text-slate-400">
                          SePay ID: {item.sepayTransactionId}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={dismiss}
            className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center mt-2"
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              Close
            </Text>
          </TouchableOpacity>
        </>
      )}
    </BottomSheetModal>
  );
};
