import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Keyboard,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppTextInput, GlowButton, OTPInputField } from "@/components/atoms";
import { PasswordStrengthIndicator } from "@/components/molecules/common";
import { evaluatePassword } from "@/utils/password";
import { COLORS } from "@/constants/theme";
import { authApi } from "@/apis/authApi";
import { showErrorToast, showSuccessToast } from "@/config/toastConfig";
import { getServerMessage } from "@/apis/client";

// Màn hình Xác thực Mã OTP và Đặt lại Mật khẩu Mới cho cư dân
export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  const scrollViewRef = useRef<ScrollView>(null);
  const newPasswordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const [email, setEmail] = useState(params.email || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [errorMessage, setErrorMessage] = useState("");
  const [keyboardBottomInset, setKeyboardBottomInset] = useState(32);

  // Lắng nghe sự kiện bàn phím để tự động mở rộng khoảng đệm đáy và cuộn mượt mà
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardBottomInset(e.endCoordinates.height + 24);
      },
    );

    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardBottomInset(32);
      },
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Cuộn màn hình mượt mà xuống phía dưới khi bàn phím mở
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 200);
  };

  // Tự động đếm ngược thời gian chờ trước khi cho phép gửi lại mã OTP mới
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const interval = setInterval(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCountdown]);

  // Gửi lại mã OTP xác thực mới đến email của người dùng
  const handleResendOtp = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address");
      return;
    }

    setErrorMessage("");
    setIsResending(true);

    try {
      const response = await authApi.forgotPassword(trimmedEmail);
      setResendCountdown(60);
      showSuccessToast(
        "OTP Resent",
        response.message || "Please check your email inbox for the new code.",
      );
    } catch (error: any) {
      const errorMsg =
        getServerMessage(error) ||
        "Failed to resend code. Please try again shortly.";
      setErrorMessage(errorMsg);
      showErrorToast("Request Failed", errorMsg);
    } finally {
      setIsResending(false);
    }
  };

  // Xác thực mã OTP và cập nhật mật khẩu mới cho tài khoản
  const handleResetPassword = async () => {
    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();

    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address");
      return;
    }

    if (!trimmedOtp) {
      setErrorMessage("Please enter the 6-digit verification code");
      return;
    }

    if (trimmedOtp.length !== 6) {
      setErrorMessage("Verification code must be exactly 6 digits");
      return;
    }

    const evaluation = evaluatePassword(newPassword, confirmPassword);
    if (!evaluation.hasMinLength) {
      setErrorMessage("Password must be at least 8 characters");
      return;
    }

    if (!evaluation.isMatching) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await authApi.resetPassword(
        trimmedEmail,
        trimmedOtp,
        newPassword,
      );
      showSuccessToast(
        "Password updated",
        response.message || "You can now sign in with your new password.",
      );
      router.replace({
        pathname: "/(auth)/login",
        params: { registeredEmail: trimmedEmail },
      });
    } catch (error: any) {
      const errorMsg =
        getServerMessage(error) ||
        "Failed to reset password. Please check your verification code.";
      setErrorMessage(errorMsg);
      showErrorToast("Reset Failed", errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: keyboardBottomInset,
          }}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Nút quay lại màn hình trước */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-white items-center justify-center mb-6 border border-slate-200"
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <View>
            {/* Header tiêu đề */}
            <View className="mb-6">
              <Text className="text-2xl font-hanken-bold text-slate-900 mb-2">
                Reset password
              </Text>
              <Text className="text-[14px] font-geist text-slate-500 leading-[22px]">
                Enter the 6-digit code we emailed you, then choose a new password.
              </Text>
            </View>

            {/* Thông tin tài khoản nhận mã */}
            {params.email ? (
              <View className="flex-row items-center justify-between p-4 bg-white rounded-xl border border-slate-200 mb-6">
                <View className="flex-1 mr-3">
                  <Text className="text-[13px] font-geist text-slate-500 mb-0.5">
                    Account email
                  </Text>
                  <Text
                    className="text-[14px] font-geist-semibold text-slate-900"
                    numberOfLines={1}
                  >
                    {email}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.back()}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  activeOpacity={0.7}
                >
                  <Text className="text-[12px] font-geist-semibold text-primary">
                    Change
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="mb-6">
                <AppTextInput
                  label="Account email"
                  leftIcon="mail-outline"
                  placeholder="name@example.com"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </View>
            )}

            {/* Khối nhập mã xác thực OTP 6 số */}
            <View className="mb-4">
              <Text className="text-[13px] font-geist text-on-surface-variant mb-1.5">
                Verification code
              </Text>
              <OTPInputField
                length={6}
                value={otp}
                onChangeOTP={(code) => {
                  setOtp(code);
                  if (errorMessage) setErrorMessage("");
                }}
                onComplete={() => {
                  newPasswordInputRef.current?.focus();
                  scrollToBottom();
                }}
                autoFocus={false}
              />

              {/* Hàng đếm ngược và gửi lại mã OTP */}
              <View className="flex-row justify-between items-center mt-3 px-0.5">
                <Text className="text-[13px] font-geist text-slate-500">
                  Didn't get a code?
                </Text>
                {resendCountdown > 0 ? (
                  <Text className="text-[13px] font-geist text-slate-500">
                    Resend in{" "}
                    <Text className="text-slate-900 font-geist-semibold tabular-nums">
                      {resendCountdown}s
                    </Text>
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={isResending}
                    activeOpacity={0.7}
                  >
                    <Text className="text-[13px] font-geist-semibold text-primary">
                      {isResending ? "Sending" : "Resend code"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Khối thiết lập mật khẩu mới */}
            <View className="mb-6 mt-2">
              <View className="mb-4">
                <AppTextInput
                  ref={newPasswordInputRef}
                  label="New password"
                  leftIcon="lock-closed-outline"
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  onFocus={scrollToBottom}
                  isPassword
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    confirmPasswordInputRef.current?.focus();
                    scrollToBottom();
                  }}
                  blurOnSubmit={false}
                />
              </View>

              {/* Thước đo độ mạnh mật khẩu và danh sách tiêu chí bảo mật */}
              {newPassword.length > 0 && (
                <View className="mb-4">
                  <PasswordStrengthIndicator
                    password={newPassword}
                    confirmPassword={confirmPassword}
                  />
                </View>
              )}

              <View>
                <AppTextInput
                  ref={confirmPasswordInputRef}
                  label="Confirm new password"
                  leftIcon="lock-closed-outline"
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  onFocus={scrollToBottom}
                  isPassword
                  returnKeyType="done"
                  onSubmitEditing={handleResetPassword}
                />
              </View>

              {/* Thông báo lỗi nếu có */}
              {!!errorMessage && (
                <View className="bg-red-50 p-3 rounded-xl mt-4 border border-red-200">
                  <Text className="text-[13px] font-geist text-red-600">
                    {errorMessage}
                  </Text>
                </View>
              )}
            </View>

            {/* Nút xác nhận đặt lại mật khẩu */}
            <View>
              <GlowButton
                title={isLoading ? "Saving" : "Save new password"}
                onPress={handleResetPassword}
                disabled={isLoading}
                loading={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
