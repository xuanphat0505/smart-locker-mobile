import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { OTPInputField, GlowButton } from '@/components/atoms';
import { COLORS } from '@/constants/theme';
import { authApi } from '@/apis/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import { showSuccessToast, showErrorToast } from '@/config/toastConfig';

// Màn hình cổng bảo mật cấp 2 xác thực danh tính khi đăng nhập tài khoản
export default function Verify2FaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tempToken?: string; email?: string }>();
  const setAuthSession = useAuthStore((state) => state.setAuthSession);

  const [authMode, setAuthMode] = useState<'totp' | 'recovery'>('totp');
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const tempToken = params.tempToken || '';
  const email = params.email || 'tài khoản của bạn';

  // Gửi mã xác thực lên máy chủ để cấp quyền phiên làm việc
  const handleVerify = async (codeToSubmit?: string) => {
    const activeCode =
      codeToSubmit || (authMode === 'totp' ? totpCode : recoveryCode.trim());

    if (!tempToken) {
      setErrorMessage(
        'Session has expired. Please return to the login screen.',
      );
      return;
    }

    if (!activeCode) {
      setErrorMessage(
        authMode === 'totp'
          ? 'Please enter the 6-digit authentication code'
          : 'Please enter your emergency recovery code',
      );
      return;
    }

    if (authMode === 'totp' && activeCode.length !== 6) {
      setErrorMessage('Verification code must be exactly 6 digits');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}

      const response = await authApi.authenticate2fa({
        tempToken,
        code: activeCode,
        isRecoveryCode: authMode === 'recovery',
      });

      await setAuthSession(
        response.user,
        response.accessToken,
        response.refreshToken,
      );

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      showSuccessToast(
        'Login Successful',
        `Welcome back, ${response.user.name}!`,
      );

      const isActive = response.user.approvalStatus === 'ACTIVE';
      if (response.user.role === 'RESIDENT' && !isActive) {
        router.replace('/(auth)/approval-status' as any);
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Invalid or expired verification code';
      setErrorMessage(msg);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
      showErrorToast('Verification Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Tự động kiểm tra khi nhập đủ 6 số OTP
  const handleOtpComplete = (code: string) => {
    setTotpCode(code);
    handleVerify(code);
  };

  // Chuyển đổi giữa chế độ OTP và mã khôi phục
  const handleToggleAuthMode = (mode: 'totp' | 'recovery') => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setAuthMode(mode);
    setErrorMessage('');
    setTotpCode('');
    setRecoveryCode('');
  };

  // Quay về màn hình đăng nhập chính
  const handleBackToLogin = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.replace('/(auth)/login' as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingVertical: 20,
            justifyContent: 'space-between',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Thanh điều hướng đỉnh */}
            <TouchableOpacity
              onPress={handleBackToLogin}
              className="w-10 h-10 rounded-full bg-white items-center justify-center mb-6 border border-slate-200"
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={20} color="#0F172A" />
            </TouchableOpacity>

            {/* Header kỹ thuật theo phong cách Cổng bảo mật */}
            <View className="mb-6">
              <View className="flex-row items-center mb-2">
                <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                <Text className="text-[11px] font-geist-semibold text-primary uppercase tracking-widest">
                  Two-Factor Authentication
                </Text>
              </View>

              <Text className="text-[26px] font-hanken-extrabold text-slate-900 tracking-tight">
                Security Verification
              </Text>

              {/* Thẻ định danh tài khoản */}
              <View className="flex-row items-center mt-2.5">
                <Text className="text-[13px] font-geist text-slate-500 mr-2">
                  Account:
                </Text>
                <View className="px-2.5 py-1 rounded-md bg-white border border-slate-200">
                  <Text className="text-[12px] font-mono text-slate-800">
                    {email}
                  </Text>
                </View>
              </View>
            </View>

            {/* Bộ chuyển đổi Tab phương thức cơ học */}
            <View className="flex-row bg-slate-100 rounded-xl p-1 border border-slate-200 mb-6">
              <TouchableOpacity
                onPress={() => handleToggleAuthMode('totp')}
                className={`flex-1 py-2.5 rounded-lg items-center ${
                  authMode === 'totp'
                    ? 'bg-white border border-slate-200'
                    : ''
                }`}
                activeOpacity={0.7}
              >
                <Text
                  className={`text-[13px] font-hanken-bold ${
                    authMode === 'totp' ? 'text-primary' : 'text-slate-500'
                  }`}
                >
                  Authenticator App
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleToggleAuthMode('recovery')}
                className={`flex-1 py-2.5 rounded-lg items-center ${
                  authMode === 'recovery'
                    ? 'bg-white border border-slate-200'
                    : ''
                }`}
                activeOpacity={0.7}
              >
                <Text
                  className={`text-[13px] font-hanken-bold ${
                    authMode === 'recovery'
                      ? 'text-primary'
                      : 'text-slate-500'
                  }`}
                >
                  Recovery Code
                </Text>
              </TouchableOpacity>
            </View>

            {/* Vùng nhập mã */}
            {authMode === 'totp' ? (
              <View className="mb-4">
                <Text className="text-[11px] font-geist text-slate-500 mb-2 uppercase tracking-wider">
                  6-digit code from Google Authenticator
                </Text>

                <OTPInputField
                  length={6}
                  value={totpCode}
                  onChangeOTP={(val) => {
                    setTotpCode(val);
                    if (errorMessage) setErrorMessage('');
                  }}
                  onComplete={handleOtpComplete}
                  autoFocus
                />

                <View className="flex-row items-center justify-center mt-2.5">
                  <Ionicons
                    name="time-outline"
                    size={13}
                    color="#64748B"
                    style={{ marginRight: 4 }}
                  />
                  <Text className="text-[11px] font-geist text-slate-500">
                    Code refreshes automatically every 30 seconds
                  </Text>
                </View>
              </View>
            ) : (
              <View className="mb-4">
                <Text className="text-[11px] font-geist text-slate-500 mb-2 uppercase tracking-wider">
                  Emergency Recovery Code
                </Text>

                <View className="h-14 bg-white rounded-xl border border-slate-200 px-4 flex-row items-center">
                  <Ionicons
                    name="key-outline"
                    size={18}
                    color={COLORS.primary}
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    value={recoveryCode}
                    onChangeText={(val) => {
                      setRecoveryCode(val.toUpperCase().replace(/\s/g, ''));
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="E.g. A1B2C3D4"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    autoFocus
                    className="flex-1 text-[16px] font-mono font-bold text-slate-900 tracking-widest"
                  />
                </View>
                <Text className="text-[11px] font-geist text-slate-500 mt-1.5">
                  Each emergency recovery code can only be used once
                </Text>
              </View>
            )}

            {/* Khung báo lỗi */}
            {!!errorMessage && (
              <View className="flex-row items-center bg-red-50 p-3 rounded-xl mb-4 border border-red-200">
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color="#EF4444"
                />
                <Text className="text-[12px] font-geist text-red-600 ml-2 flex-1">
                  {errorMessage}
                </Text>
              </View>
            )}

            {/* Nút xác nhận */}
            <View className="mt-4">
              <GlowButton
                title={isLoading ? 'VERIFYING...' : 'VERIFY & CONTINUE'}
                rightIcon={
                  isLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  )
                }
                onPress={() => handleVerify()}
                disabled={
                  isLoading ||
                  (authMode === 'totp'
                    ? totpCode.length !== 6
                    : !recoveryCode.trim())
                }
              />
            </View>
          </View>

          {/* Footer quay lại */}
          <View className="items-center pt-6 pb-2">
            <TouchableOpacity
              onPress={handleBackToLogin}
              activeOpacity={0.7}
              className="py-2 px-4"
            >
              <Text className="text-[13px] font-geist text-slate-500 text-center">
                Need help?{' '}
                <Text className="text-primary font-hanken-bold">
                  Back to Sign In
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
