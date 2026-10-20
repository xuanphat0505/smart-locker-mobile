import React from "react";
import { View, Text } from "react-native";
import { usePricingPolicy } from "@/hooks/usePayment";
import { getSubscriberFreeHours } from "@/utils/pricing.util";

export interface SubscriptionStatusCardProps {
  isActive: boolean;
  expiresAt?: string;
  onPressSubscribe?: () => void;
  loading?: boolean;
}

// Khối tiêu đề mở hiển thị trạng thái và thông tin gói Citibox Pass không dùng thẻ bo góc
export const SubscriptionStatusCard: React.FC<SubscriptionStatusCardProps> = ({
  isActive,
  expiresAt,
}) => {
  const { policy } = usePricingPolicy();

  // Định dạng ngày hết hạn gói theo ngày tháng năm chuẩn
  const formatExpiryDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Tính số ngày sử dụng còn lại của gói dịch vụ
  const getDaysRemaining = (dateString?: string) => {
    if (!dateString) return 0;
    const diffMs = new Date(dateString).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / (24 * 3600 * 1000)));
  };

  const daysRemaining = getDaysRemaining(expiresAt);
  const isExpiringSoon = isActive && daysRemaining <= 3;

  return (
    <View className="pt-1 pb-4 px-1">
      {/* Hàng nhãn phân loại và huy hiệu trạng thái mở */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-primary mr-2" />
          <Text className="text-[11px] font-geist-bold uppercase tracking-wider text-primary">
            CITIBOX RESIDENT PASS
          </Text>
        </View>

        <View
          className={`px-2.5 py-1 rounded-full border flex-row items-center ${
            isActive
              ? isExpiringSoon
                ? "bg-amber-50 border-amber-200"
                : "bg-emerald-50 border-emerald-200"
              : "bg-slate-100 border-slate-200"
          }`}
        >
          {isActive ? (
            <View
              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                isExpiringSoon ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
          ) : null}
          <Text
            className={`text-[11px] font-geist-bold ${
              isActive
                ? isExpiringSoon
                  ? "text-amber-700"
                  : "text-emerald-700"
                : "text-slate-500"
            }`}
          >
            {isActive
              ? isExpiringSoon
                ? `${daysRemaining} ${daysRemaining === 1 ? "day" : "days"} left`
                : "ACTIVE"
              : "INACTIVE"}
          </Text>
        </View>
      </View>

      {/* Tiêu đề lớn phong cách mở thoáng đãng */}
      <Text className="text-[24px] font-hanken-extrabold text-slate-900 tracking-tight">
        {isActive ? "Resident Priority Pass" : "Resident Membership"}
      </Text>

      {/* Thông số phụ không dùng khung thẻ */}
      {isActive ? (
        <Text className="text-[13px] font-geist text-slate-500 mt-1">
          Valid until <Text className="font-geist-bold text-slate-800">{formatExpiryDate(expiresAt)}</Text> • <Text className="font-geist-bold text-primary">{daysRemaining} {daysRemaining === 1 ? "day" : "days"} left</Text>
        </Text>
      ) : (
        <Text className="text-[13px] font-geist text-slate-500 mt-1 leading-5">
          Free first {getSubscriberFreeHours({ policy })} hours of storage on all parcels, then a reduced late fee until warehouse transfer.
        </Text>
      )}
    </View>
  );
};
