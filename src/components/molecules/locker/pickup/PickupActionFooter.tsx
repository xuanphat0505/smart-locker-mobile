import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";
import { LockerStep, AccessRowStatus } from "@/types/locker.interface";
import { formatCurrency } from "@/utils/format";

export interface PickupActionFooterProps {
  step: LockerStep;
  isUnlocked: boolean;
  isError: boolean;
  isNearby: boolean;
  isBleScanning: boolean;
  isManualUnlockRequired?: boolean;
  lockerCode: string;
  targetStation: string;
  stationCheck: AccessRowStatus;
  authCheck: AccessRowStatus;
  actuatorCheck: AccessRowStatus;
  ctaOpacity: Animated.Value;
  ctaTranslate: Animated.Value;
  handleDone: () => void;
  handleVerifyAndUnlock: () => void;
  onScanPress: () => void;
  onBackPress: () => void;
  onReportPress?: () => void;
  hasPendingFee?: boolean;
  feeAmount?: number;
  onPayPress?: () => void;
}

// Khối các nút hành động tương tác ở chân trang theo từng trạng thái nhận hàng
export const PickupActionFooter: React.FC<PickupActionFooterProps> = ({
  step,
  isUnlocked,
  isError,
  isNearby,
  isBleScanning,
  isManualUnlockRequired = false,
  lockerCode,
  targetStation,
  stationCheck,
  authCheck,
  actuatorCheck,
  ctaOpacity,
  ctaTranslate,
  handleDone,
  handleVerifyAndUnlock,
  onScanPress,
  onBackPress,
  onReportPress,
  hasPendingFee = false,
  feeAmount,
  onPayPress,
}) => {
  // Chỉ cho hoàn tất khi cả ba bước phần cứng (nhả chốt, lấy hàng, đóng cửa) đã đạt
  const isAllStepsPassed =
    stationCheck === "passed" &&
    authCheck === "passed" &&
    actuatorCheck === "passed";

  return (
    <>
      {isUnlocked ? (
        <Animated.View
          style={{
            opacity: ctaOpacity,
            transform: [{ translateY: ctaTranslate }],
          }}
        >
          {isAllStepsPassed ? (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleDone}
              className="h-[54px] rounded-full bg-[#111315] border border-[#272A30] items-center justify-center flex-row"
              style={SHADOW.darkCard}
            >
              <Ionicons name="checkmark-done" size={18} color={COLORS.onPrimary} />
              <Text className="text-[15px] font-hanken-extrabold text-white tracking-wide ml-2">
                Pickup Completed
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="h-[54px] rounded-full bg-white border border-slate-200 items-center justify-center flex-row">
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text className="text-[13px] font-hanken-bold text-slate-600 ml-2.5">
                Waiting for locker sensors...
              </Text>
            </View>
          )}
        </Animated.View>
      ) : isError ? (
        <View className="gap-2.5">
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleVerifyAndUnlock}
            className="h-[54px] rounded-full bg-[#111315] border border-[#272A30] items-center justify-center flex-row"
            style={SHADOW.darkCard}
          >
            <Ionicons name="refresh" size={18} color={COLORS.onPrimary} />
            <Text className="text-[15px] font-hanken-extrabold text-white ml-2">
              Retry Unlock
            </Text>
          </TouchableOpacity>

          {onReportPress && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onReportPress}
              className="h-[48px] rounded-full bg-rose-50 border border-rose-200 items-center justify-center flex-row"
            >
              <Ionicons name="flag-outline" size={16} color={COLORS.error} />
              <Text className="text-[14px] font-geist-bold text-rose-600 ml-2">
                Report a Problem
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBackPress}
            className="h-[48px] rounded-full bg-white border border-slate-200 items-center justify-center"
          >
            <Text className="text-[14px] font-geist-bold text-slate-600">
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      ) : hasPendingFee ? (
        <View className="gap-2.5">
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={onPayPress}
            className="h-[54px] rounded-full bg-emerald-600 border border-emerald-700 items-center justify-center flex-row shadow-lg"
            style={SHADOW.darkCard}
          >
            <Ionicons name="card-outline" size={20} color={COLORS.onPrimary} />
            <Text className="text-[15px] font-hanken-extrabold text-white tracking-wider ml-2">
              {feeAmount
                ? `Pay Storage Fee (${formatCurrency(feeAmount)})`
                : "Pay Storage Fee to Unlock"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBackPress}
            className="h-[48px] rounded-full bg-white border border-slate-200 items-center justify-center"
          >
            <Text className="text-[14px] font-geist-bold text-slate-600">
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      ) : step === "verifying" || (isNearby && !isManualUnlockRequired) ? (
        // Đã ở gần và tự động mở khóa sắp chạy thì hiện trạng thái chờ, không hiện nút bấm thủ công
        <View className="h-[54px] rounded-full bg-white border border-slate-200 items-center justify-center">
          <View className="flex-row items-center">
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text className="text-[13px] font-hanken-bold text-slate-600 ml-2.5">
              {step === "verifying"
                ? "Verifying access permissions..."
                : "Preparing to unlock..."}
            </Text>
          </View>
        </View>
      ) : isNearby ? (
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleVerifyAndUnlock}
          className="h-[54px] rounded-full bg-[#111315] border border-[#272A30] items-center justify-center flex-row shadow-lg"
          style={SHADOW.darkCard}
        >
          <Ionicons name="lock-open-outline" size={20} color={COLORS.onPrimary} />
          <Text className="text-[15px] font-hanken-extrabold text-white tracking-wider ml-2">
            1-Tap Unlock Locker #{lockerCode}
          </Text>
        </TouchableOpacity>
      ) : (
        <View className="gap-2.5">
          <View className="h-[54px] rounded-full bg-slate-100 border border-slate-200 items-center justify-center flex-row px-4">
            <Ionicons name="radio-outline" size={18} color={COLORS.onSurfaceSubtle} />
            <Text className="text-[13px] font-hanken-bold text-slate-400 ml-2">
              {isBleScanning
                ? "Searching station signal (1-3m)..."
                : "Move closer to unlock (1-3m)"}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onScanPress}
            className="h-[48px] rounded-full bg-slate-100 border border-slate-300 items-center justify-center flex-row"
          >
            <Ionicons name="qr-code-outline" size={17} color={COLORS.primary} />
            <Text className="text-[13px] font-hanken-bold text-primary ml-2">
              Scan QR at station instead
            </Text>
          </TouchableOpacity>

        </View>
      )}

      <Text className="text-center text-[10px] font-geist text-slate-400 mt-5">
        {targetStation} · Secure smart locker connection
      </Text>
    </>
  );
};
