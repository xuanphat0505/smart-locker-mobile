import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppTextInput, GlowButton } from '@/components/atoms';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import Toast from 'react-native-toast-message';

// Màn hình Đăng Nhập tinh gọn chuẩn thực tế cho ứng dụng Smart Locker
export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    registeredEmail?: string;
    apartment?: string;
    justRegistered?: string;
  }>();
  const { login, isLoading } = useAuth();
  const passwordInputRef = useRef<TextInput>(null);

  const [email, setEmail] = useState(params.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Tự động điền email vừa đăng ký và kích hoạt Toast thông báo (không tự động mở bàn phím)
  useEffect(() => {
    if (params.registeredEmail) {
      setEmail(params.registeredEmail);

      // Kích hoạt Toast sau khi màn hình đăng nhập đã hiển thị ổn định
      let toastTimer: ReturnType<typeof setTimeout> | undefined;
      if (params.justRegistered === 'true') {
        toastTimer = setTimeout(() => {
          Toast.show({
            type: 'success',
            text1: 'Đăng Ký Hồ Sơ Thành Công!',
            text2: `Hồ sơ căn hộ ${params.apartment || ''} đã được gửi tới Ban Quản Lý.`,
            visibilityTime: 4000,
          });
          router.setParams({ justRegistered: undefined });
        }, 400);
      }

      return () => {
        if (toastTimer) clearTimeout(toastTimer);
      };
    }
  }, [params.registeredEmail, params.justRegistered, params.apartment, router]);

  // Xử lý sự kiện đăng nhập và chuyển hướng vào ứng dụng
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập Email và Mật khẩu');
      return;
    }
    setErrorMessage('');
    try {
      await login({
        email: email.trim(),
        password: password.trim(),
      });
    } catch (err) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.');
      }
    }
  };

  // Chuyển hướng trực tiếp đến màn hình Đăng Ký Cư Dân
  const handleNavigateRegister = () => {
    router.push('/(auth)/register-resident' as any);
  };

  // Chuyển hướng nhanh đến chức năng quét mã QR trạm tủ gửi hàng của Tài Xế
  const handleNavigateCourierDropOff = () => {
    router.push('/drop-off/scan' as any);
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

          {/* Form Nhập Liệu Cư Dân */}
          <View className="mb-4">
            <AppTextInput
              label="Email"
              leftIcon="person-outline"
              placeholder="Nhập địa chỉ email..."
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
              title={isLoading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
              rightIcon={
                isLoading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                )
              }
              onPress={handleLogin}
              disabled={isLoading}
            />
          </View>

          {/* Dải Phân Cách Hoặc Dành Cho Tài Xế Gửi Hàng */}
          <View className="my-5 flex-row items-center justify-between">
            <View className="h-[1px] bg-outline/40 flex-1" />
            <Text className="text-[11px] font-geist-semibold text-on-surface-subtle mx-3 tracking-wider">
              DÀNH CHO TÀI XẾ GIAO HÀNG
            </Text>
            <View className="h-[1px] bg-outline/40 flex-1" />
          </View>

          {/* Card Tiện Ích Gửi Hàng Nhanh Không Cần Tài Khoản */}
          <TouchableOpacity
            className="bg-surface rounded-xl p-4 border border-outline/70 flex-row items-center justify-between active:border-primary"
            onPress={handleNavigateCourierDropOff}
            activeOpacity={0.8}
          >
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-11 h-11 rounded-lg bg-primary/15 items-center justify-center mr-3 border border-primary/30">
                <Ionicons name="qr-code-outline" size={22} color={COLORS.primary} />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center mb-0.5">
                  <Text className="text-[15px] font-hanken-bold text-white mr-2">
                    Tài Xế Gửi Hàng
                  </Text>
                  <View className="bg-primary/20 px-2 py-0.5 rounded-full">
                    <Text className="text-[10px] font-geist-semibold text-primary">
                      KHÔNG CẦN TÀI KHOẢN
                    </Text>
                  </View>
                </View>
                <Text className="text-[12px] font-hanken text-on-surface-variant leading-[16px]">
                  Quét mã QR trên trạm tủ để mở ngăn giao hàng ngay
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.onSurfaceSubtle} />
          </TouchableOpacity>

          {/* Footer Đăng Ký Cư Dân */}
          <View className="flex-row justify-center items-center pt-6">
            <Text className="text-[14px] font-hanken text-on-surface-variant mr-1.5">
              Cư dân chưa có tài khoản?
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
