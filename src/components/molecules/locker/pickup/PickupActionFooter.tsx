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

export interface PickupActionFooterProps {
  step: LockerStep;
  isUnlocked: boolean;
  isError: boolean;
  isNearby: boolean;
  isBleScanning: boolean;
  isExpoGo: boolean;
  isBleSupported: boolean;
  lockerCode: string;
  targetStation: string;
  authCheck: AccessRowStatus;
  actuatorCheck: AccessRowStatus;
  ctaOpacity: Animated.Value;
  ctaTranslate: Animated.Value;
  handleDone: () => void;
  handleVerifyAndUnlock: () => void;
  simulateNearbyForTesting: () => void;
  onScanPress: () => void;
  onBackPress: () => void;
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
  isExpoGo,
  isBleSupported,
  lockerCode,
  targetStation,
  authCheck,
  actuatorCheck,
  ctaOpacity,
  ctaTranslate,
  handleDone,
  handleVerifyAndUnlock,
  simulateNearbyForTesting,
  onScanPress,
  onBackPress,
  hasPendingFee = false,
  feeAmount,
  onPayPress,
}) => {
  return (
    <>
      {isUnlocked ? (
        <Animated.View
          style={{
            opacity: ctaOpacity,
            transform: [{ translateY: ctaTranslate }],
          }}
        >
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleDone}
            className="h-[54px] rounded-full bg-[#111315] border border-[#272A30] items-center justify-center flex-row"
            style={SHADOW.darkCard}
          >
            <Ionicons
              name={actuatorCheck === "passed" ? "checkmark-done" : "checkmark"}
              size={18}
              color="#FFFFFF"
              className="mr-1.5"
            />
            <Text className="text-[15px] font-hanken-extrabold text-white tracking-wide ml-1.5">
              {actuatorCheck === "passed"
                ? "Pickup Completed"
                : authCheck === "passed"
                ? "Close Door or Tap to Finish"
                : "Collected & Done"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      ) : isError ? (
        <View className="gap-2.5">
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleVerifyAndUnlock}
            className="h-[54px] rounded-full bg-[#111315] border border-[#272A30] items-center justify-center flex-row"
            style={SHADOW.darkCard}
          >
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
            <Text className="text-[15px] font-hanken-extrabold text-white ml-2">
              Retry Unlock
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
      ) : hasPendingFee ? (
        <View className="gap-2.5">
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={onPayPress}
            className="h-[54px] rounded-full bg-emerald-600 border border-emerald-700 items-center justify-center flex-row shadow-lg"
            style={SHADOW.darkCard}
          >
            <Ionicons name="card-outline" size={20} color="#FFFFFF" />
            <Text className="text-[15px] font-hanken-extrabold text-white tracking-wider ml-2">
              {feeAmount
                ? `Nộp phí lưu kho (${feeAmount.toLocaleString("vi-VN")}₫)`
                : "Nộp phí lưu kho để mở tủ"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBackPress}
            className="h-[48px] rounded-full bg-white border border-slate-200 items-center justify-center"
          >
            <Text className="text-[14px] font-geist-bold text-slate-600">
              Quay lại
            </Text>
          </TouchableOpacity>
        </View>
      ) : step === "verifying" ? (
        <View className="h-[54px] rounded-full bg-white border border-slate-200 items-center justify-center">
          <View className="flex-row items-center">
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text className="text-[13px] font-hanken-bold text-slate-600 ml-2.5">
              Verifying access permissions...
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
          <Ionicons name="lock-open-outline" size={20} color="#FFFFFF" />
          <Text className="text-[15px] font-hanken-extrabold text-white tracking-wider ml-2">
            1-Tap Unlock Locker #{lockerCode}
          </Text>
        </TouchableOpacity>
      ) : (
        <View className="gap-2.5">
          <View className="h-[54px] rounded-full bg-slate-100 border border-slate-200 items-center justify-center flex-row px-4">
            <Ionicons name="radio-outline" size={18} color="#94A3B8" />
            <Text className="text-[13px] font-hanken-bold text-slate-400 ml-2">
              {isBleScanning
                ? "Searching station signal (1-3m)..."
                : "Move closer to unlock (1-3m)"}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onScanPress}
            className="h-[48px] rounded-full bg-blue-50 border border-blue-200 items-center justify-center flex-row"
          >
            <Ionicons name="qr-code-outline" size={17} color={COLORS.primary} />
            <Text className="text-[13px] font-hanken-bold text-primary ml-2">
              Scan QR at station instead
            </Text>
          </TouchableOpacity>

          {(isExpoGo || !isBleSupported) && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={simulateNearbyForTesting}
              className="py-1.5 items-center justify-center"
            >
              <Text className="text-[11px] font-geist-bold text-slate-400 underline">
                [Demo Test] Simulate Nearby (1.8m)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text className="text-center text-[10px] font-geist text-slate-400 mt-5">
        {targetStation} · Secure smart locker connection
      </Text>
    </>
  );
};
