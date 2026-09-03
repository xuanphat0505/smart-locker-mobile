import React, { useRef, useEffect } from 'react';
import { View, Text, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { AppTextInput, GlowButton } from '@/components/atoms';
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
  onFocusField?: () => void;
  onSubmit: () => void;
}

// Bước 2: Thiết lập Email, Mật khẩu bảo mật kèm thanh đo độ mạnh 1 line có animation trượt mượt mà
export const PasswordSecurityStep: React.FC<PasswordSecurityStepProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  errorMessage,
  isLoading = false,
  submitButtonTitle = 'HOÀN TẤT ĐĂNG KÝ',
  onFocusField,
  onSubmit,
}) => {
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const evaluation = evaluatePassword(password, confirmPassword);

  // Shared value quản lý phần trăm chiều rộng thanh Line
  const animatedWidth = useSharedValue(evaluation.percent);

  // Cập nhật hoạt ảnh trượt từ từ khi độ mạnh thay đổi
  useEffect(() => {
    animatedWidth.value = withTiming(evaluation.percent, {
      duration: 350,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [evaluation.percent, animatedWidth]);

  // Style động áp dụng cho thanh Line
  const animatedBarStyle = useAnimatedStyle(() => {
    return {
      width: `${animatedWidth.value}%`,
      backgroundColor: evaluation.strengthColor,
    };
  }, [evaluation.strengthColor]);

  return (
    <Animated.View entering={FadeInRight.duration(260)} key="step-2">
      <View className="mb-6">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          Thiết Lập Mật Khẩu
        </Text>
        <Text className="text-[14px] font-hanken text-on-surface-variant">
          Nhập địa chỉ email và mật khẩu an toàn để kích hoạt tài khoản
        </Text>
      </View>

      {/* Địa chỉ Email */}
      <AppTextInput
        label="Địa chỉ Email đăng nhập"
        leftIcon="mail-outline"
        placeholder="example@gmail.com"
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
        label="Mật khẩu truy cập"
        leftIcon="lock-closed-outline"
        placeholder="Nhập mật khẩu..."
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

      {/* Thanh đo độ mạnh và Checklist điều kiện */}
      {password.length > 0 && (
        <View className="bg-surface rounded-lg p-3.5 border border-outline mb-4 -mt-2">
          {/* Thanh đo mức độ */}
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Độ mạnh mật khẩu:
            </Text>
            <Text
              className="text-[12px] font-geist-bold"
              style={{ color: evaluation.strengthColor }}
            >
              {evaluation.strengthLabel}
            </Text>
          </View>

          {/* Thanh Line 1 vạch liền mạch trượt mượt mà */}
          <View className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden mb-3 border border-outline/30">
            <Animated.View
              className="h-full rounded-full"
              style={animatedBarStyle}
            />
          </View>

          {/* Checklist 3 tiêu chí trực quan */}
          <View className="gap-1.5">
            <View className="flex-row items-center">
              <Ionicons
                name={
                  evaluation.hasMinLength ? 'checkmark-circle' : 'ellipse-outline'
                }
                size={14}
                color={evaluation.hasMinLength ? COLORS.success : COLORS.onSurfaceSubtle}
              />
              <Text
                className={`text-[12px] font-hanken ml-2 ${
                  evaluation.hasMinLength ? 'text-white' : 'text-on-surface-subtle'
                }`}
              >
                Tối thiểu 8 ký tự
              </Text>
            </View>

            <View className="flex-row items-center">
              <Ionicons
                name={
                  evaluation.hasUpperAndLower ? 'checkmark-circle' : 'ellipse-outline'
                }
                size={14}
                color={
                  evaluation.hasUpperAndLower
                    ? COLORS.success
                    : COLORS.onSurfaceSubtle
                }
              />
              <Text
                className={`text-[12px] font-hanken ml-2 ${
                  evaluation.hasUpperAndLower ? 'text-white' : 'text-on-surface-subtle'
                }`}
              >
                Chứa chữ hoa và chữ thường
              </Text>
            </View>

            <View className="flex-row items-center">
              <Ionicons
                name={
                  evaluation.hasNumber ? 'checkmark-circle' : 'ellipse-outline'
                }
                size={14}
                color={evaluation.hasNumber ? COLORS.success : COLORS.onSurfaceSubtle}
              />
              <Text
                className={`text-[12px] font-hanken ml-2 ${
                  evaluation.hasNumber ? 'text-white' : 'text-on-surface-subtle'
                }`}
              >
                Chứa ít nhất 1 chữ số
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Xác nhận mật khẩu */}
      <AppTextInput
        ref={confirmPasswordInputRef}
        label="Xác nhận lại mật khẩu"
        leftIcon="shield-checkmark-outline"
        placeholder="Nhập lại mật khẩu..."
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
              evaluation.isMatching ? 'text-success' : 'text-error'
            }`}
          >
            {evaluation.isMatching
              ? 'Mật khẩu trùng khớp'
              : 'Mật khẩu xác nhận không khớp'}
          </Text>
        </View>
      )}

      {/* Thông báo lỗi nếu có */}
      {!!errorMessage && (
        <View className="flex-row items-center bg-error-container p-3 rounded-md mb-4 border border-error/20">
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
          <Text className="text-[13px] font-hanken text-error ml-2 flex-1">
            {errorMessage}
          </Text>
        </View>
      )}

      {/* Nút Hoàn Tất */}
      <GlowButton
        title={isLoading ? 'ĐANG ĐĂNG KÝ...' : submitButtonTitle}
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
