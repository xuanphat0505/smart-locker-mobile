import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FeeInfoResponse } from "@/types";
import { usePricingPolicy } from "@/hooks/usePayment";
import { COLORS } from "@/constants/theme";
import { formatClock } from "@/utils/format";

export interface PackageFeeBadgeProps {
  feeInfo: FeeInfoResponse | null;
  loading?: boolean;
  onPressPay?: () => void;
}

// Thẻ hiển thị trạng thái lưu kho và mức phí 4 chặng của bưu kiện
export const PackageFeeBadge: React.FC<PackageFeeBadgeProps> = ({
  feeInfo,
  loading = false,
  onPressPay,
}) => {
  const { policy: cachedPolicy } = usePricingPolicy();
  const policy = feeInfo?.policy ?? cachedPolicy;

  if (loading) {
    return (
      <View className="bg-slate-50 border border-slate-200 rounded-2xl p-3 mb-4 flex-row items-center">
        <Ionicons name="time-outline" size={18} color={COLORS.onSurfaceVariant} />
        <Text className="text-[12px] font-geist text-slate-500 ml-2">
          Checking storage duration and fees...
        </Text>
      </View>
    );
  }

  if (!feeInfo) return null;

  const now = Date.now();
  // Kiện hàng chỉ được coi là đã trả phí trước nếu không còn nợ phí và thời hạn bảo chứng còn hiệu lực
  const isProtected =
    feeInfo.feeDue === 0 &&
    Boolean(feeInfo.paidUntil) &&
    new Date(feeInfo.paidUntil!).getTime() > now;

  // Xác định cấu hình hiển thị màu sắc và thông điệp theo 4 chặng lưu kho
  const getBadgeConfig = () => {
    if (isProtected) {
      const expiryDate = new Date(feeInfo.paidUntil!);
      const timeStr = `${formatClock(expiryDate)} ${expiryDate.getDate()}/${expiryDate.getMonth() + 1}`;

      return {
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        icon: "shield-checkmark" as const,
        iconColor: "#059669",
        titleColor: "text-emerald-800",
        descColor: "text-emerald-600",
        title: "Storage Fee Prepaid",
        desc: `Valid for pickup until ${timeStr}. Ready to unlock!`,
        actionText: null,
      };
    }

    if (!feeInfo.isOverdue && feeInfo.feeDue === 0) {
      return {
        bg: "bg-slate-100",
        border: "border-slate-300",
        icon: "checkmark-circle" as const,
        iconColor: COLORS.accent,
        titleColor: "text-slate-900",
        descColor: "text-slate-600",
        title: `Free Storage Window (${feeInfo.freeUntilHours ?? policy.t1Hours}h)`,
        desc: `Stored for ${feeInfo.hoursElapsed}h (First ${feeInfo.freeUntilHours ?? policy.t1Hours}h free)`,
        actionText: null,
      };
    }

    if (!feeInfo.isOverdue && feeInfo.feeDue > 0) {
      return {
        bg: "bg-slate-50",
        border: "border-slate-200",
        icon: "receipt-outline" as const,
        iconColor: COLORS.accent,
        titleColor: "text-slate-800",
        descColor: "text-slate-600",
        title: "Standard Pickup Fee",
        desc: `Base fee: ${feeInfo.feeDue.toLocaleString("en-US")} VND`,
        actionText: "Pay Now",
      };
    }

    if (feeInfo.currentTier === "TIER_1") {
      return {
        bg: "bg-amber-50",
        border: "border-amber-200",
        icon: "alert-circle" as const,
        iconColor: "#D97706",
        titleColor: "text-amber-900",
        descColor: "text-amber-700",
        title: `Tier 1: Overnight Overdue (+${feeInfo.overdueFee.toLocaleString("en-US")} VND)`,
        desc: `Stored for ${feeInfo.hoursElapsed}h. Overdue fee ${feeInfo.feeDue.toLocaleString("en-US")} VND required to unlock.`,
        actionText: "Pay to Unlock",
      };
    }

    if (feeInfo.currentTier === "TIER_2") {
      return {
        bg: "bg-orange-50",
        border: "border-orange-200",
        icon: "warning" as const,
        iconColor: "#EA580C",
        titleColor: "text-orange-950",
        descColor: "text-orange-800",
        title: `Tier 2: 2nd Day Overdue (Fee: ${feeInfo.feeDue.toLocaleString("en-US")} VND)`,
        desc: `Stored for ${feeInfo.hoursElapsed}h. Parcel will be retrieved after ${policy.t3Hours}h.`,
        actionText: "Pay to Unlock",
      };
    }

    return {
      bg: "bg-rose-50",
      border: "border-rose-200",
      icon: "archive" as const,
      iconColor: "#E11D48",
      titleColor: "text-rose-950",
      descColor: "text-rose-800",
      title: `Tier 3: Transferred to Warehouse (Cap ${feeInfo.feeDue.toLocaleString("en-US")} VND)`,
      desc: `Overdue ${policy.t3Hours}h+. Capped fee: ${feeInfo.feeDue.toLocaleString("en-US")} VND. Please contact management.`,
      actionText: "Pay Retrieval Fee",
    };
  };

  const config = getBadgeConfig();

  return (
    <View
      className={`${config.bg} border ${config.border} rounded-2xl p-3.5 mb-4`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-2">
          <Ionicons name={config.icon} size={20} color={config.iconColor} />
          <View className="ml-2.5 flex-1">
            <Text className={`text-[13px] font-hanken-bold ${config.titleColor}`}>
              {config.title}
            </Text>
            <Text className={`text-[11px] font-geist ${config.descColor} mt-0.5`}>
              {config.desc}
            </Text>
          </View>
        </View>

        {config.actionText && onPressPay && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onPressPay()}
            className="bg-primary px-3 py-1.5 rounded-xl"
          >
            <Text className="text-[11px] font-geist-bold text-white">
              {config.actionText}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
