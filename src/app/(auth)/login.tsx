import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppTextInput, GlowButton } from '@/components/atoms';
import { COLORS } from '@/constants/theme';

// Màn hình Đăng Nhập tinh gọn chuẩn thực tế cho ứng dụng Smart Locker
export default function LoginScreen() {
  const router = useRouter();
  const passwordInputRef = useRef<TextInput>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Xử lý sự kiện đăng nhập và chuyển hướng vào ứng dụng
  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập Email/SĐT và Mật khẩu');
      return;
    }
    setErrorMessage('');
    router.replace('/(tabs)');
  };

  // Chuyển hướng đến màn hình lựa chọn loại tài khoản đăng ký
  const handleNavigateRegister = () => {
    router.push('/(auth)/role-select' as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 }}
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo & Tiêu đề Tinh Gọn */}
          <View className="mb-8">
            <View className="flex-row items-center mb-5">
              <View className="w-10 h-10 rounded-md bg-primary items-center justify-center mr-3">
                <Ionicons name="cube" size={22} color="#FFFFFF" />
              </View>
              <View>
                <Text className="text-[20px] font-hanken-extrabold text-white tracking-[0.5px]">
                  SMART LOCKER
                </Text>
                <Text className="text-[12px] font-geist text-on-surface-subtle">
                  Tủ Đồ Thông Minh Chung Cư
                </Text>
              </View>
            </View>

            <Text className="text-[26px] font-hanken-extrabold text-white mb-1">
              Đăng Nhập
            </Text>
            <Text className="text-[14px] font-hanken text-on-surface-variant">
              Nhập thông tin tài khoản của bạn để tiếp tục
            </Text>
          </View>

          {/* Form Nhập Liệu */}
          <View className="mb-6">
            <AppTextInput
              label="Email hoặc Số điện thoại"
              leftIcon="person-outline"
              placeholder="Nhập email hoặc số điện thoại..."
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
              label="Mật khẩu"
              leftIcon="lock-closed-outline"
              placeholder="Nhập mật khẩu..."
              value={password}
              onChangeText={setPassword}
              isPassword
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />

            {/* Ghi nhớ & Quên mật khẩu */}
            <View className="flex-row justify-between items-center mt-1 mb-6">
              <TouchableOpacity
                className="flex-row items-center"
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
              >
                <View
                  className={`w-4 h-4 rounded-[4px] border-[1px] items-center justify-center mr-2 ${
                    rememberMe ? 'bg-primary border-primary' : 'bg-surface-elevated border-outline'
                  }`}
                >
                  {rememberMe && <Ionicons name="checkmark" size={12} color="#FFF" />}
                </View>
                <Text className="text-[13px] font-hanken text-on-surface-variant">
                  Ghi nhớ đăng nhập
                </Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7}>
                <Text className="text-[13px] font-geist text-primary">
                  Quên mật khẩu?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Thông báo lỗi nếu có */}
            {!!errorMessage && (
              <View className="flex-row items-center bg-error-container p-3 rounded-md mb-4 border border-error/20">
                <Ionicons name="alert-circle-outline" size={18} color={COLORS.error} />
                <Text className="text-[13px] font-hanken text-error ml-2 flex-1">
                  {errorMessage}
                </Text>
              </View>
            )}

            {/* Nút Đăng Nhập */}
            <GlowButton
              title="ĐĂNG NHẬP"
              rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
              onPress={handleLogin}
            />
          </View>

          {/* Footer Đăng Ký */}
          <View className="flex-row justify-center items-center pt-4">
            <Text className="text-[14px] font-hanken text-on-surface-variant mr-1.5">
              Chưa có tài khoản?
            </Text>
            <TouchableOpacity
              onPress={handleNavigateRegister}
              activeOpacity={0.7}
              className="flex-row items-center"
            >
              <Text className="text-[14px] font-geist-semibold text-primary">
                Đăng ký ngay
              </Text>
              <Ionicons name="chevron-forward" size={15} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
