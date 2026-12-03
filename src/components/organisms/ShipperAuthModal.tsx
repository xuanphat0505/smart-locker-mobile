import React, { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppTextInput } from "@/components/atoms/AppTextInput";
import { GlowButton } from "@/components/atoms/GlowButton";
import { useLockerStore } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { COLORS } from "@/constants/theme";
import { BottomSheetModal } from "@/components/molecules/common/BottomSheetModal";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";
import { getErrorMessage } from "@/apis/client";

const OTP_LENGTH = 6;

interface ShipperAuthModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

// Modal xác thực số điện thoại của tài xế giao hàng qua mã OTP
export default function ShipperAuthModal({
  visible,
  onClose,
  onSuccess,
}: ShipperAuthModalProps) {
  const {
    sendShipperOtp,
    verifyShipperOtp,
  } = useLockerStore(
    useShallow((state) => ({
      sendShipperOtp: state.sendShipperOtp,
      verifyShipperOtp: state.verifyShipperOtp,
    })),
  );

  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isOtpFocused, setIsOtpFocused] = useState(false);
  const otpInputRef = useRef<TextInput>(null);

  // Đếm ngược thời gian gửi lại mã OTP
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Reset trạng thái khi đóng mở modal
  useEffect(() => {
    if (!visible) {
      setStep("PHONE");
      setOtp("");
      setDevOtp(undefined);
    }
  }, [visible]);

  // Gửi mã xác thực OTP tới số điện thoại tài xế
  const handleSendOtp = async () => {
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 10) {
      showErrorToast(
        "Invalid Phone Number",
        "Please enter a valid 10-digit phone number",
      );
      return;
    }

    setIsSending(true);
    try {
      const res = await sendShipperOtp(cleanPhone);
      setIsSending(false);
      setDevOtp(res?.devOtp);
      setStep("OTP");
      setCountdown(60);
      showSuccessToast(
        "OTP Code Sent",
        res?.message || `6-digit code sent to ${cleanPhone}`,
      );
    } catch (err) {
      setIsSending(false);
      const msg =
        getErrorMessage(err, "Could not send OTP. Please try again.");
      showErrorToast("Failed to Send OTP", msg);
    }
  };

  // Xác minh mã OTP 6 số và kích hoạt phiên làm việc
  const handleVerifyOtp = async () => {
    const cleanOtp = otp.trim();
    const cleanName = name.trim().replace(/\s+/g, " ");
    if (cleanName.length < 2 || cleanName.length > 60) {
      showErrorToast(
        "Invalid Name",
        "Full name must be between 2 and 60 characters",
      );
      return;
    }
    if (cleanOtp.length !== OTP_LENGTH) {
      showErrorToast(
        "Invalid OTP Code",
        "Verification code must be exactly 6 digits",
      );
      return;
    }

    setIsVerifying(true);
    try {
      await verifyShipperOtp(phone.trim(), cleanOtp, cleanName);
      setIsVerifying(false);
      showSuccessToast(
        "Verification Successful",
        `Active session enabled for ${cleanName} (${phone.trim()})`,
      );
      onSuccess?.();
      onClose();
    } catch (err) {
      setIsVerifying(false);
      const msg =
        getErrorMessage(err, "Incorrect or expired OTP code");
      showErrorToast("Verification Failed", msg);
    }
  };

  // Chỉ giữ lại chữ số và cắt theo độ dài mã OTP
  const handleOtpChange = (text: string) => {
    setOtp(text.replace(/\D/g, "").slice(0, OTP_LENGTH));
  };

  const canSubmit = otp.trim().length === OTP_LENGTH && name.trim().length >= 2;
  const activeOtpIndex = Math.min(otp.length, OTP_LENGTH - 1);

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      avoidKeyboard
      header={({ dismiss }) => (
        <View className="flex-row items-center mb-6">
          <View className="flex-1 mr-4">
            {/* Thanh tiến trình 2 bước, đoạn đã đến được tô màu thương hiệu */}
            <View
              className="flex-row gap-1.5"
              accessibilityLabel={`Step ${step === "PHONE" ? 1 : 2} of 2`}
            >
              {[1, 2].map((segment) => (
                <View
                  key={segment}
                  className={`flex-1 h-1 rounded-full ${
                    segment <= (step === "PHONE" ? 1 : 2)
                      ? "bg-primary"
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </View>
          </View>
          <TouchableOpacity
            onPress={dismiss}
            hitSlop={8}
            accessibilityLabel="Close"
            className="w-8 h-8 rounded-full bg-surface-highlight items-center justify-center"
          >
            <Ionicons name="close" size={18} color={COLORS.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
      )}
    >
      {step === "PHONE" ? (
        <View>
          <Text className="text-[22px] font-hanken-extrabold text-on-surface mb-1.5">
            Verify your phone
          </Text>
          <Text className="text-[14px] font-hanken text-on-surface-variant leading-[21px] mb-6">
            We will text you a 6-digit code. Once verified, this device stays
            trusted for 60 days.
          </Text>

          <AppTextInput
            label="Phone number"
            leftIcon="call-outline"
            value={phone}
            onChangeText={setPhone}
            placeholder="0397 192 664"
            keyboardType="phone-pad"
            maxLength={10}
            autoFocus
          />

          <GlowButton
            title="Send code"
            onPress={handleSendOtp}
            loading={isSending}
            disabled={phone.trim().length < 10}
            variant="primary"
            size="lg"
            rightIcon={
              <Ionicons name="arrow-forward" size={18} color={COLORS.onPrimary} />
            }
          />

          <View className="flex-row items-center justify-center mt-4">
            <Ionicons
              name="lock-closed-outline"
              size={13}
              color={COLORS.onSurfaceSubtle}
            />
            <Text className="text-[12px] font-hanken text-on-surface-subtle ml-1.5">
              Your number is only used to confirm who is delivering.
            </Text>
          </View>
        </View>
      ) : (
        <View>
          <Text className="text-[22px] font-hanken-extrabold text-on-surface mb-1.5">
            Enter the code
          </Text>
          <View className="flex-row items-center flex-wrap mb-6">
            <Text className="text-[14px] font-hanken text-on-surface-variant">
              Sent to{" "}
              <Text className="font-hanken-bold text-on-surface">{phone}</Text>
            </Text>
            <TouchableOpacity
              onPress={() => setStep("PHONE")}
              hitSlop={8}
              className="ml-2"
            >
              <Text className="text-[14px] font-hanken-bold text-primary">
                Change
              </Text>
            </TouchableOpacity>
          </View>

          {/* Các ô hiển thị mã OTP, một TextInput ẩn nhận toàn bộ ký tự để hỗ trợ dán và tự điền mã */}
          <Pressable
            onPress={() => otpInputRef.current?.focus()}
            accessibilityLabel={`Verification code, ${OTP_LENGTH} digits`}
          >
            <View className="flex-row justify-between">
              {Array.from({ length: OTP_LENGTH }).map((_, index) => {
                const digit = otp[index];
                const isActive = isOtpFocused && index === activeOtpIndex;
                return (
                  <View
                    key={index}
                    className={`w-[46px] h-[56px] rounded-xl items-center justify-center border ${
                      isActive
                        ? "border-primary bg-primary/5"
                        : digit
                          ? "border-slate-300 bg-white"
                          : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <Text className="text-[22px] font-geist-bold text-on-surface">
                      {digit ?? ""}
                    </Text>
                  </View>
                );
              })}
            </View>

            <TextInput
              ref={otpInputRef}
              value={otp}
              onChangeText={handleOtpChange}
              onFocus={() => setIsOtpFocused(true)}
              onBlur={() => setIsOtpFocused(false)}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={OTP_LENGTH}
              autoFocus
              caretHidden
              style={{
                position: "absolute",
                opacity: 0,
                width: "100%",
                height: "100%",
              }}
            />
          </Pressable>

          <View className="flex-row justify-between items-center mt-3 mb-5">
            {devOtp ? (
              <TouchableOpacity
                onPress={() => handleOtpChange(devOtp)}
                hitSlop={8}
                className="flex-row items-center"
              >
                <Ionicons
                  name="flask-outline"
                  size={14}
                  color={COLORS.primary}
                />
                <Text className="text-[12px] font-hanken text-primary ml-1">
                  Test code {devOtp}, tap to fill
                </Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            {countdown > 0 ? (
              <Text className="text-[13px] font-hanken text-on-surface-subtle">
                Resend in {countdown}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleSendOtp} hitSlop={8}>
                <Text className="text-[13px] font-hanken-bold text-primary">
                  Resend code
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <AppTextInput
            label="Your full name"
            leftIcon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder="Tran Van B"
            maxLength={60}
            autoCapitalize="words"
          />

          <GlowButton
            title="Verify and continue"
            onPress={handleVerifyOtp}
            loading={isVerifying}
            disabled={!canSubmit}
            variant="primary"
            size="lg"
            rightIcon={
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={COLORS.onPrimary}
              />
            }
          />
        </View>
      )}
    </BottomSheetModal>
  );
}
