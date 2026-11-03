import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AppTextInput, GlowButton } from '@/components/atoms';
import { PasswordStrengthIndicator } from '@/components/molecules/common';
import { evaluatePassword } from '@/utils/password';
import { COLORS } from '@/constants/theme';

interface PasswordSecurityStepProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  errorMessage?: string;
  isLoading?: boolean;
  submitButtonTitle?: string;
  agreedToTerms: boolean;
  setAgreedToTerms: (val: boolean) => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
  onFocusField?: () => void;
  onSubmit: () => void;
}

// Bước 2: Thiết lập Email và Mật khẩu bảo mật kèm bộ đo độ mạnh chuẩn Citibox
export const PasswordSecurityStep: React.FC<PasswordSecurityStepProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  errorMessage,
  isLoading = false,
  submitButtonTitle = 'COMPLETE REGISTRATION',
  agreedToTerms,
  setAgreedToTerms,
  onOpenLegal,
  onFocusField,
  onSubmit,
}) => {
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const evaluation = evaluatePassword(password, confirmPassword);

  return (
    <Animated.View entering={FadeInRight.duration(260)} key="step-2">
      <View className="mb-6">
        <Text className="text-[24px] font-hanken-extrabold text-slate-900 mb-1">
          Set Up Password
        </Text>
        <Text className="text-[14px] font-hanken text-slate-500">
          Enter your email and a secure password to activate your account
        </Text>
      </View>

      {/* Địa chỉ Email */}
      <AppTextInput
        label="Email Address"
        leftIcon="mail-outline"
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        returnKeyType="next"
        onSubmitEditing={() => passwordInputRef.current?.focus()}
        blurOnSubmit={false}
      />

      {/* Mật khẩu */}
      <AppTextInput
        ref={passwordInputRef}
        label="Create Password"
        leftIcon="lock-closed-outline"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        onFocus={onFocusField}
        isPassword
        returnKeyType="next"
        onSubmitEditing={() => {
          confirmPasswordInputRef.current?.focus();
          onFocusField?.();
        }}
        blurOnSubmit={false}
      />

      {/* Thước đo độ mạnh mật khẩu tái sử dụng */}
      {password.length > 0 && (
        <View className="mb-4 -mt-2">
          <PasswordStrengthIndicator
            password={password}
            confirmPassword={confirmPassword}
            showMatchingStatus={false}
          />
        </View>
      )}

      {/* Xác nhận mật khẩu */}
      <AppTextInput
        ref={confirmPasswordInputRef}
        label="Confirm Password"
        leftIcon="shield-checkmark-outline"
        placeholder="Re-enter your password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        onFocus={onFocusField}
        isPassword
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />

      {/* Thông báo trạng thái trùng khớp mật khẩu */}
      {confirmPassword.length > 0 && (
        <View className="flex-row items-center -mt-2 mb-4 ml-1">
          <Ionicons
            name={evaluation.isMatching ? 'checkmark-circle' : 'close-circle'}
            size={15}
            color={evaluation.isMatching ? COLORS.success : COLORS.error}
          />
          <Text
            className={`text-[12px] font-hanken ml-1.5 ${
              evaluation.isMatching ? 'text-emerald-600' : 'text-error'
            }`}
          >
            {evaluation.isMatching
              ? 'Passwords match'
              : 'Passwords do not match'}
          </Text>
        </View>
      )}

      {/* Đồng ý Điều khoản sử dụng và Chính sách quyền riêng tư */}
      <View className="flex-row items-start mb-4">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setAgreedToTerms(!agreedToTerms)}
          hitSlop={8}
          className="mt-0.5"
        >
          <Ionicons
            name={agreedToTerms ? 'checkbox' : 'square-outline'}
            size={18}
            color={agreedToTerms ? COLORS.primary : '#94A3B8'}
          />
        </TouchableOpacity>
        <Text className="flex-1 text-[13px] font-hanken text-slate-500 ml-2.5 leading-5">
          I agree to the{' '}
          <Text
            className="font-hanken-bold text-slate-900 underline"
            onPress={() => onOpenLegal('terms')}
          >
            Terms of Use
          </Text>{' '}
          and{' '}
          <Text
            className="font-hanken-bold text-slate-900 underline"
            onPress={() => onOpenLegal('privacy')}
          >
            Privacy Policy
          </Text>
          , including the use of my Face ID data.
        </Text>
      </View>

      {/* Thông báo lỗi nếu có */}
      {!!errorMessage && (
        <View className="flex-row items-center bg-red-50 p-3 rounded-xl mb-4 border border-red-200">
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
          <Text className="text-[13px] font-hanken text-red-600 ml-2 flex-1">
            {errorMessage}
          </Text>
        </View>
      )}

      {/* Nút Hoàn Tất */}
      <GlowButton
        title={isLoading ? 'REGISTERING...' : submitButtonTitle}
        rightIcon={
          isLoading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="checkmark-circle" size={18} color="#FFF" />
          )
        }
        onPress={onSubmit}
        disabled={isLoading}
      />
    </Animated.View>
  );
};
