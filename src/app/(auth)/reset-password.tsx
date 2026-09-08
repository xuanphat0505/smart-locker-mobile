import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppTextInput, GlowButton, OTPInputField } from "@/components/atoms";
import { PasswordStrengthIndicator } from "@/components/molecules/auth";
import { evaluatePassword } from "@/utils/password";
import { COLORS } from "@/constants/theme";
import { authApi } from "@/apis/authApi";
import { showErrorToast, showSuccessToast } from "@/config/toastConfig";

// Màn hình Xác thực Mã OTP và Đặt lại Mật khẩu Mới cho cư dân
export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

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
      setErrorMessage("Vui lòng nhập địa chỉ email");
      return;
    }

    setErrorMessage("");
    setIsResending(true);

    try {
      const response = await authApi.forgotPassword(trimmedEmail);
      setResendCountdown(60);
      showSuccessToast(
        "Đã gửi lại mã OTP",
        response.message || "Vui lòng kiểm tra hộp thư email của bạn.",
      );
    } catch (error: any) {
      const errorMsg =
        error?.response?.data?.message ||
        "Không thể gửi lại mã OTP. Vui lòng thử lại sau giây lát.";
      setErrorMessage(errorMsg);
      showErrorToast("Thao tác thất bại", errorMsg);
    } finally {
      setIsResending(false);
    }
  };

  // Xác thực mã OTP và cập nhật mật khẩu mới cho tài khoản
  const handleResetPassword = async () => {
    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();

    if (!trimmedEmail) {
      setErrorMessage("Vui lòng nhập địa chỉ email");
      return;
    }

    if (!trimmedOtp) {
      setErrorMessage("Vui lòng nhập mã OTP gồm 6 chữ số");
      return;
    }

    if (trimmedOtp.length !== 6) {
      setErrorMessage("Mã OTP phải có đúng 6 chữ số");
      return;
    }

    const evaluation = evaluatePassword(newPassword, confirmPassword);
    if (!evaluation.hasMinLength) {
      setErrorMessage("Mật khẩu mới phải có tối thiểu 8 ký tự");
      return;
    }

    if (!evaluation.isMatching) {
      setErrorMessage("Mật khẩu xác nhận không trùng khớp");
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
        "Thành công",
        response.message || "Đặt lại mật khẩu thành công!",
      );
      router.replace({
        pathname: "/(auth)/login",
        params: { registeredEmail: trimmedEmail },
      });
    } catch (error: any) {
      const errorMsg =
        error?.response?.data?.message ||
        "Không thể đặt lại mật khẩu. Vui lòng kiểm tra lại mã OTP.";
      setErrorMessage(errorMsg);
      showErrorToast("Thao tác thất bại", errorMsg);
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
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: 40,
          }}
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Nút quay lại màn hình trước */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-surface-elevated items-center justify-center mb-6 border border-outline/30"
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.onSurface} />
          </TouchableOpacity>

          <View>
            {/* Header tiêu đề */}
            <View className="mb-6">
              <Text className="text-[26px] font-hanken-extrabold text-on-surface mb-2 tracking-tight">
                Đặt lại mật khẩu
              </Text>
              <Text className="text-[14px] font-geist text-on-surface-variant leading-[22px]">
                Nhập mã xác thực gồm 6 chữ số và thiết lập mật khẩu mới cho tài khoản.
              </Text>
            </View>

            {/* Thông tin tài khoản nhận mã */}
            {params.email ? (
              <View className="flex-row items-center justify-between p-3.5 bg-surface-elevated rounded-xl border border-outline/40 mb-6">
                <View className="flex-row items-center flex-1 mr-2">
                  <View className="w-8 h-8 rounded-lg bg-surface items-center justify-center mr-3 border border-outline/30">
                    <Ionicons name="mail-outline" size={16} color={COLORS.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[11px] font-geist text-on-surface-variant uppercase tracking-wider">
                      Email tài khoản
                    </Text>
                    <Text
                      className="text-[14px] font-geist-semibold text-white"
                      numberOfLines={1}
                    >
                      {email}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => router.back()}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  activeOpacity={0.7}
                >
                  <Text className="text-[12px] font-geist-medium text-primary">
                    Thay đổi
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="mb-6">
                <AppTextInput
                  label="Email tài khoản"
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
              <Text className="text-[12px] font-geist-bold text-on-surface-variant uppercase tracking-wider mb-1">
                Mã xác thực OTP
              </Text>
              <OTPInputField
                length={6}
                value={otp}
                onChangeOTP={(code) => {
                  setOtp(code);
                  if (errorMessage) setErrorMessage("");
                }}
                onComplete={() => newPasswordInputRef.current?.focus()}
                autoFocus={false}
              />

              {/* Hàng đếm ngược và gửi lại mã OTP */}
              <View className="flex-row justify-between items-center mt-2 px-0.5">
                <Text className="text-[13px] font-geist text-on-surface-variant">
                  Chưa nhận được mã?
                </Text>
                {resendCountdown > 0 ? (
                  <Text className="text-[13px] font-geist text-on-surface-variant">
                    Gửi lại sau{" "}
                    <Text className="text-white font-geist-semibold tabular-nums">
                      ({resendCountdown}s)
                    </Text>
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={isResending}
                    activeOpacity={0.7}
                  >
                    <Text className="text-[13px] font-geist-semibold text-primary">
                      {isResending ? "Đang gửi..." : "Gửi lại mã OTP"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Khối thiết lập mật khẩu mới */}
            <View className="mb-6 mt-2">
              <Text className="text-[12px] font-geist-bold text-on-surface-variant uppercase tracking-wider mb-3">
                Mật khẩu mới
              </Text>

              <View className="mb-3">
                <AppTextInput
                  ref={newPasswordInputRef}
                  label="Mật khẩu mới"
                  leftIcon="lock-closed-outline"
                  placeholder="Tối thiểu 8 ký tự..."
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  isPassword
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
                  blurOnSubmit={false}
                />
              </View>

              {/* Thước đo độ mạnh mật khẩu và danh sách tiêu chí bảo mật */}
              {newPassword.length > 0 && (
                <View className="mb-3 -mt-1">
                  <PasswordStrengthIndicator
                    password={newPassword}
                    confirmPassword={confirmPassword}
                  />
                </View>
              )}

              <View className="mb-1">
                <AppTextInput
                  ref={confirmPasswordInputRef}
                  label="Xác nhận mật khẩu"
                  leftIcon="lock-closed-outline"
                  placeholder="Nhập lại mật khẩu mới..."
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  isPassword
                  returnKeyType="done"
                  onSubmitEditing={handleResetPassword}
                />
              </View>

              {/* Thông báo lỗi nếu có */}
              {!!errorMessage && (
                <View className="flex-row items-center bg-error-container p-3 rounded-lg mt-3 border border-error/20">
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={COLORS.error}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[13px] font-geist text-error flex-1">
                    {errorMessage}
                  </Text>
                </View>
              )}
            </View>

            {/* Nút xác nhận đặt lại mật khẩu */}
            <View className="mt-1">
              <GlowButton
                title={isLoading ? "Đang xử lý..." : "Xác nhận đặt lại mật khẩu"}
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
