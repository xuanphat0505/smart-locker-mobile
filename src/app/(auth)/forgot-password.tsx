import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppTextInput, GlowButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";
import { authApi } from "@/apis/authApi";
import { showErrorToast, showSuccessToast } from "@/config/toastConfig";
import { getServerMessage } from "@/apis/client";

// Màn hình Yêu cầu Gửi Mã OTP Đặt lại Mật khẩu qua Email cho cư dân
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Gửi yêu cầu lấy mã xác thực OTP đến máy chủ backend và chuyển sang bước nhập OTP
  const handleSendOtp = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await authApi.forgotPassword(trimmedEmail);
      showSuccessToast(
        "OTP Sent",
        response.message || "Please check your email inbox for the verification code.",
      );
      router.push({
        pathname: "/(auth)/reset-password",
        params: { email: trimmedEmail },
      });
    } catch (error: any) {
      const errorMsg =
        getServerMessage(error) ||
        "Failed to send verification code. Please try again.";
      setErrorMessage(errorMsg);
      showErrorToast("Request Failed", errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Điều hướng người dùng trực tiếp sang màn hình nhập OTP nếu đã có mã sẵn
  const handleNavigateToReset = () => {
    router.push({
      pathname: "/(auth)/reset-password",
      params: { email: email.trim() },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingVertical: 20,
          }}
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
            <View className="mb-8">
              <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-4 border border-slate-300">
                <Ionicons name="key-outline" size={28} color={COLORS.primary} />
              </View>
              <Text className="text-2xl font-hanken-extrabold text-slate-900 mb-2">
                Forgot Password?
              </Text>
              <Text className="text-[14px] font-geist text-slate-500 leading-[22px]">
                Enter your registered email address and we will send a 6-digit verification code to reset your password.
              </Text>
            </View>

            {/* Ô nhập Email */}
            <View className="mb-4">
              <AppTextInput
                label="Email Address"
                leftIcon="mail-outline"
                placeholder="name@example.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errorMessage) setErrorMessage("");
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
              />

              {/* Thông báo lỗi nếu có */}
              {!!errorMessage && (
                <View className="flex-row items-center bg-red-50 p-3 rounded-xl mt-2 mb-4 border border-red-200">
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={COLORS.error}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[13px] font-geist text-red-600 flex-1">
                    {errorMessage}
                  </Text>
                </View>
              )}
            </View>

            {/* Nút gửi mã OTP */}
            <View className="mt-4">
              <GlowButton
                title={isLoading ? "Sending code..." : "Send Verification Code"}
                onPress={handleSendOtp}
                disabled={isLoading}
                loading={isLoading}
                icon={
                  !isLoading ? (
                    <Ionicons name="paper-plane-outline" size={18} color="#FFF" />
                  ) : undefined
                }
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
