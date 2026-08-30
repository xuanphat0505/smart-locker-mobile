import React, { useRef } from 'react';
import { View, Text, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import { AppTextInput, GlowButton } from '@/components/atoms';
import { COLORS } from '@/constants/theme';

interface AccountInfoStepProps {
  title: string;
  subtitle: string;
  name: string;
  setName: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  errorMessage?: string;
  onNext: () => void;
}

// Bước 1: Nhập thông tin tài khoản cơ bản tái sử dụng cho cả Cư Dân và Shipper
export const AccountInfoStep: React.FC<AccountInfoStepProps> = ({
  title,
  subtitle,
  name,
  setName,
  phone,
  setPhone,
  email,
  setEmail,
  password,
  setPassword,
  errorMessage,
  onNext,
}) => {
  const phoneInputRef = useRef<TextInput>(null);
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);

  return (
    <Animated.View entering={FadeInLeft.duration(260)} key="step-1">
      <View className="mb-6">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          {title}
        </Text>
        <Text className="text-[14px] font-hanken text-on-surface-variant">
          {subtitle}
        </Text>
      </View>

      <AppTextInput
        label="Họ và tên"
        leftIcon="person-outline"
        placeholder="Ví dụ: Nguyễn Văn A"
        value={name}
        onChangeText={setName}
        returnKeyType="next"
        onSubmitEditing={() => phoneInputRef.current?.focus()}
        blurOnSubmit={false}
      />

      <AppTextInput
        ref={phoneInputRef}
        label="Số điện thoại"
        leftIcon="call-outline"
        placeholder="Ví dụ: 0912 345 678"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        returnKeyType="next"
        onSubmitEditing={() => emailInputRef.current?.focus()}
        blurOnSubmit={false}
      />

      <AppTextInput
        ref={emailInputRef}
        label="Địa chỉ Email"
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

      <AppTextInput
        ref={passwordInputRef}
        label="Mật khẩu truy cập"
        leftIcon="lock-closed-outline"
        placeholder="Tối thiểu 6 ký tự..."
        value={password}
        onChangeText={setPassword}
        isPassword
        returnKeyType="done"
        onSubmitEditing={onNext}
      />

      {/* Thông báo lỗi nếu có */}
      {!!errorMessage && (
        <View className="flex-row items-center bg-error-container p-3 rounded-md mb-4 border border-error/20">
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
          <Text className="text-[13px] font-hanken text-error ml-2 flex-1">
            {errorMessage}
          </Text>
        </View>
      )}

      {/* Nút Tiếp Tục */}
      <GlowButton
        title="TIẾP TỤC"
        rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
        onPress={onNext}
      />
    </Animated.View>
  );
};
