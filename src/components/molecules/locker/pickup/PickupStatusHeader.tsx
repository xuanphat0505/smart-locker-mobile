import React from "react";
import { View, Text, Animated } from "react-native";
import { LockerStep, AccessRowStatus } from "@/types/locker.interface";

export interface PickupStatusHeaderProps {
  step: LockerStep;
  isUnlocked: boolean;
  isError: boolean;
  isNearby: boolean;
  isBleScanning: boolean;
  verificationMethod: "BLE" | "QR" | "NONE";
  distanceMeters: number | null;
  targetStation: string;
  lockerCode: string;
  errorMessage: string;
  stationCheck: AccessRowStatus;
  authCheck: AccessRowStatus;
  actuatorCheck: AccessRowStatus;
  statusOpacity: Animated.Value;
  statusSlide: Animated.Value;
  hasPendingFee?: boolean;
}

// Khối tiêu đề thông điệp trạng thái mở khóa với hoạt ảnh chuyển động trượt mượt mà
export const PickupStatusHeader: React.FC<PickupStatusHeaderProps> = ({
  step,
  isUnlocked,
  isError,
  isNearby,
  isBleScanning,
  verificationMethod,
  distanceMeters,
  targetStation,
  lockerCode,
  errorMessage,
  stationCheck,
  authCheck,
  actuatorCheck,
  statusOpacity,
  statusSlide,
  hasPendingFee = false,
}) => {
  return (
    <Animated.View
      style={{
        opacity: statusOpacity,
        transform: [{ translateY: statusSlide }],
      }}
    >
      <View className="mb-6 px-1">
        {isUnlocked ? (
          <>
            <View className="flex-row items-center mb-1.5">
              <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
              <Text className="text-[11px] font-geist-bold text-emerald-600 tracking-[1.2px]">
                {actuatorCheck === "passed"
                  ? "PICKUP COMPLETED"
                  : authCheck === "passed"
                  ? "PACKAGE RETRIEVED"
                  : "SOLENOID UNLOCKED"}
              </Text>
            </View>

            <Text className="text-[24px] font-hanken-extrabold text-slate-900">
              {actuatorCheck === "passed"
                ? "Locker Locked Safely"
                : authCheck === "passed"
                ? "Parcel Retrieved"
                : "Locker Door Opened"}
            </Text>

            <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
              {actuatorCheck === "passed"
                ? "Door closed securely. Pickup completed!"
                : authCheck === "passed"
                ? "Package retrieved. Please push door firmly to lock."
                : "Latch released. Pull door open and take your package out."}
            </Text>
          </>
        ) : isError ? (
          <>
            <View className="flex-row items-center mb-1.5">
              <View className="w-2 h-2 rounded-full bg-rose-500 mr-2" />
              <Text className="text-[11px] font-geist-bold text-rose-600 tracking-[1.2px]">
                {stationCheck === "failed"
                  ? "STATION OFFLINE"
                  : authCheck === "failed"
                  ? "AUTHENTICATION FAILED"
                  : "UNLOCK FAILED"}
              </Text>
            </View>

            <Text className="text-[24px] font-hanken-extrabold text-slate-900">
              {stationCheck === "failed"
                ? "Station Connection Failed"
                : authCheck === "failed"
                ? "Invalid Access Code"
                : "Unlock Failed"}
            </Text>

            <Text className="text-[13px] font-geist text-rose-600 mt-1 leading-[18px]">
              {errorMessage ||
                (stationCheck === "failed"
                  ? `Locker station ${targetStation} is currently offline or unreachable. Please check the hardware connection.`
                  : "Invalid OTP code or parcel has already been collected.")}
            </Text>
          </>
        ) : hasPendingFee ? (
          <>
            <View className="flex-row items-center mb-1.5">
              <View className="w-2 h-2 rounded-full bg-amber-500 mr-2" />
              <Text className="text-[11px] font-geist-bold text-amber-600 tracking-[1.2px]">
                PAYMENT REQUIRED
              </Text>
            </View>

            <Text className="text-[24px] font-hanken-extrabold text-slate-900">
              Payment Required
            </Text>

            <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
              Kiện hàng có phí lưu kho cần thanh toán. Vui lòng hoàn tất nộp phí để mở khóa ô tủ.
            </Text>
          </>
        ) : step === "idle" ? (
          <>
            <View className="flex-row items-center mb-1.5">
              <View
                className={`w-2 h-2 rounded-full mr-2 ${
                  isNearby ? "bg-emerald-500" : isBleScanning ? "bg-primary" : "bg-amber-500"
                }`}
              />
              <Text
                className={`text-[11px] font-geist-bold tracking-[1.2px] ${
                  isNearby ? "text-emerald-600" : isBleScanning ? "text-primary" : "text-amber-600"
                }`}
              >
                {isNearby
                  ? "PROXIMITY VERIFIED"
                  : isBleScanning
                  ? "SEARCHING BEACON"
                  : "STAND NEAR STATION"}
              </Text>
            </View>

            <Text className="text-[24px] font-hanken-extrabold text-slate-900">
              {isNearby ? "Ready to Unlock" : "Approach Station"}
            </Text>

            <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
              {isNearby
                ? verificationMethod === "QR"
                  ? "Physical presence confirmed via station QR. Tap unlock below."
                  : `Station signal detected in range (~${distanceMeters || 1.8}m). Tap unlock below.`
                : isBleScanning
                ? `Scanning BLE beacon for ${targetStation} (1-3m range)...`
                : `Please stand within 1-3m of ${targetStation} or scan the QR code on the locker.`}
            </Text>
          </>
        ) : (
          <>
            <View className="flex-row items-center mb-1.5">
              <View className="w-2 h-2 rounded-full bg-primary mr-2" />
              <Text className="text-[11px] font-geist-bold text-primary tracking-[1.2px]">
                AUTHORIZING ACCESS
              </Text>
            </View>

            <Text className="text-[24px] font-hanken-extrabold text-slate-900">
              Verifying Access
            </Text>

            <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
              Verifying access rights and unlocking locker #{lockerCode}...
            </Text>
          </>
        )}
      </View>
    </Animated.View>
  );
};
