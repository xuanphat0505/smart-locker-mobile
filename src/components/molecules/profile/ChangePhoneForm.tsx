import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import type { useChangePhone } from "@/hooks/profile/useChangePhone";

interface ChangePhoneFormProps {
  flow: ReturnType<typeof useChangePhone>;
  onBack: () => void;
}

// Biểu mẫu đổi số điện thoại: nhập số mới, nhận OTP qua SMS rồi nhập OTP để xác nhận
export function ChangePhoneForm({ flow, onBack }: ChangePhoneFormProps) {
  const isOtpStep = flow.step === "otp";

  // Gửi OTP ở bước nhập số, xác nhận OTP ở bước còn lại
  const handlePrimaryPress = () => {
    Keyboard.dismiss();
    if (isOtpStep) flow.verifyOtp();
    else flow.sendOtp();
  };

  const canSubmit = isOtpStep
    ? flow.otp.length === flow.otpLength && !flow.loading
    : flow.phone.trim().length > 0 && !flow.loading;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Nút quay lại biểu mẫu sửa hồ sơ */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onBack}
        className="flex-row items-center self-start mb-3"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="chevron-back" size={14} color={COLORS.onSurfaceVariant} />
        <Text className="text-[12px] font-hanken-bold text-slate-600 ml-0.5">
          Edit profile
        </Text>
      </TouchableOpacity>

      {isOtpStep ? (
        <View className="mb-4">
          <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
            Verification Code
          </Text>
          <View className="bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12 justify-center">
            <TextInput
              value={flow.otp}
              onChangeText={flow.changeOtp}
              keyboardType="number-pad"
              maxLength={flow.otpLength}
              placeholder="6-digit code"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="text-[16px] font-geist-bold text-slate-900 tracking-[4px] h-full"
            />
          </View>
          {flow.devOtp ? (
            <Text className="text-[11px] font-geist text-slate-400 mt-1.5">
              Test mode code: {flow.devOtp}
            </Text>
          ) : null}
          <View className="flex-row items-center justify-between mt-3">
            <TouchableOpacity activeOpacity={0.7} onPress={flow.backToPhone}>
              <Text className="text-[12px] font-hanken-bold text-slate-700">
                Use a different number
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={flow.cooldown > 0 || flow.loading}
              onPress={flow.sendOtp}
            >
              <Text
                className={`text-[12px] font-hanken-bold ${
                  flow.cooldown > 0 ? "text-slate-400" : "text-slate-700"
                }`}
              >
                {flow.cooldown > 0
                  ? `Resend in ${flow.cooldown}s`
                  : "Resend code"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View className="mb-4">
          <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
            New Phone Number
          </Text>
          <View className="bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12 justify-center">
            <TextInput
              value={flow.phone}
              onChangeText={flow.changePhone}
              keyboardType="phone-pad"
              maxLength={12}
              placeholder="e.g. 0912345678"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="text-[14px] font-geist text-slate-900 h-full"
            />
          </View>
        </View>
      )}

      {/* Thông báo lỗi nếu có */}
      {!!flow.errorMessage && (
        <View className="flex-row items-center mb-4 px-1">
          <Ionicons
            name="alert-circle-outline"
            size={15}
            color={COLORS.error}
            style={{ marginRight: 6 }}
          />
          <Text className="text-[12px] font-geist text-error flex-1">
            {flow.errorMessage}
          </Text>
        </View>
      )}

      {/* Nút gửi mã hoặc xác nhận mã */}
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={!canSubmit}
        onPress={handlePrimaryPress}
        className={`py-3.5 rounded-xl items-center justify-center mb-2 ${
          canSubmit ? "bg-primary" : "bg-slate-100 border border-slate-200"
        }`}
      >
        {flow.loading ? (
          <ActivityIndicator size="small" color={COLORS.onPrimary} />
        ) : (
          <Text
            className={`text-[14px] font-hanken-bold ${
              canSubmit ? "text-white" : "text-slate-400"
            }`}
          >
            {isOtpStep ? "Confirm" : "Send Code"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
