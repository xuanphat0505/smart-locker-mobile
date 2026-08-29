import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { PageHeader } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { AppButton } from '@/components/atoms/AppButton';
import { useAuthStore } from '@/src/store/useAuthStore';
import { COLORS } from '@/constants/theme';

const OTP_LENGTH = 6;

// Màn hình xác thực mã OTP 6 số
export default function OtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string; role?: string }>();
  const { currentRole } = useAuthStore();

  const [otp, setOtp] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [countdown, setCountdown] = useState(45);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput | null>(null);

  // Tự động kích hoạt bàn phím khi mở màn hình
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  // Bộ đếm ngược thời gian gửi lại mã OTP
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Xử lý khi người dùng nhập số hoặc hệ thống tự động điền mã SMS
  const handleOtpChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
    setOtp(cleaned);

    // Tự động kích hoạt xác nhận khi điền đủ 6 số
    if (cleaned.length === OTP_LENGTH) {
      setTimeout(() => handleVerifyOtp(), 300);
    }
  };

  // Xác thực mã OTP và điều hướng vào trang chủ tương ứng với vai trò
  const handleVerifyOtp = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const targetRole = params.role || currentRole;
      if (targetRole === 'SHIPPER') {
        router.replace('/(shipper)' as any);
      } else {
        router.replace('/(tabs)' as any);
      }
    }, 800);
  };

  // Xử lý gửi lại mã OTP và xóa chuỗi nhập hiện tại
  const handleResendOtp = () => {
    if (countdown > 0) return;
    setOtp('');
    setCountdown(45);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const isOtpComplete = otp.length === OTP_LENGTH;
  const displayPhone = params.phone || '0912 345 678';

  return (
    <SafeAreaView className="flex-1 bg-white">
      <PageHeader
        title="Xác Thực OTP"
        variant="surface"
        alignTitle="center"
        showBack={true}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 28,
            paddingVertical: 24,
          }}>
          {/* Vùng Hero Icon với 3 lớp hào quang đồng tâm */}
          <View className="items-center mb-10">
            <View
              className="w-28 h-28 rounded-full items-center justify-center mb-6"
              style={{ backgroundColor: `${COLORS.primary}18` }}>
              <View
                className="w-20 h-20 rounded-full items-center justify-center"
                style={{ backgroundColor: `${COLORS.primary}30` }}>
                <View
                  className="w-14 h-14 rounded-full items-center justify-center"
                  style={{ backgroundColor: COLORS.primary }}>
                  <MaterialCommunityIcons
                    name="shield-key-outline"
                    size={28}
                    color={COLORS.onPrimary}
                  />
                </View>
              </View>
            </View>

            <AppText
              variant="headline-lg"
              color={COLORS.onSurface}
              className="text-[26px] font-extrabold text-center mb-2">
              Nhập mã xác thực
            </AppText>

            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[14px] text-center leading-[22px]">
              Mã OTP 6 số đã được gửi qua SMS đến
            </AppText>

            {/* Số điện thoại nhận mã */}
            <View className="flex-row items-center mt-1 gap-1.5">
              <Ionicons name="call" size={14} color={COLORS.primary} />
              <AppText
                variant="body-md"
                color={COLORS.primary}
                className="text-[14px] font-bold">
                {displayPhone}
              </AppText>
            </View>
          </View>

          {/* Vùng 6 ô nhập mã OTP tương tác với Single Hidden Input */}
          <Pressable
            onPress={() => inputRef.current?.focus()}
            className="flex-row justify-between gap-2 mb-6">
            {Array.from({ length: OTP_LENGTH }).map((_, index) => {
              const digit = otp[index] || '';
              const isFilled = digit !== '';
              const isCurrentActive =
                isInputFocused &&
                (otp.length === index || (otp.length === OTP_LENGTH && index === OTP_LENGTH - 1));

              return (
                <View
                  key={index}
                  className="flex-1 rounded-2xl items-center justify-center"
                  style={{
                    height: 60,
                    backgroundColor: isFilled
                      ? '#ffdad3'
                      : isCurrentActive
                        ? '#fff5f3'
                        : '#f8fafc',
                    borderWidth: 2,
                    borderColor: isCurrentActive
                      ? COLORS.primary
                      : isFilled
                        ? COLORS.primaryContainer
                        : COLORS.surfaceContainerHigh,
                    shadowColor: isCurrentActive ? COLORS.primary : 'transparent',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: isCurrentActive ? 0.25 : 0,
                    shadowRadius: 6,
                    elevation: isCurrentActive ? 4 : 0,
                  }}>
                  <AppText
                    variant="headline-lg"
                    color={isFilled ? COLORS.primary : COLORS.onSurface}
                    className="text-[24px] font-extrabold text-center">
                    {digit}
                  </AppText>

                  {/* Thanh nhấp nháy hiển thị vị trí ô đang được trỏ tới */}
                  {isCurrentActive && !isFilled ? (
                    <View
                      className="w-[2px] h-6 bg-primary rounded-full absolute"
                      style={{ opacity: 0.8 }}
                    />
                  ) : null}
                </View>
              );
            })}
          </Pressable>

          {/* TextInput ẩn thu thập dữ liệu bàn phím và tự động điền SMS */}
          <TextInput
            ref={inputRef}
            value={otp}
            onChangeText={handleOtpChange}
            maxLength={OTP_LENGTH}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            caretHidden
            style={{
              position: 'absolute',
              opacity: 0,
              width: 1,
              height: 1,
            }}
          />

          {/* Bộ đếm thời gian gửi lại mã */}
          <View className="items-center mb-8">
            {countdown > 0 ? (
              <View
                className="flex-row items-center px-4 py-2.5 rounded-full gap-1.5"
                style={{ backgroundColor: '#f8fafc' }}>
                <Ionicons name="time-outline" size={15} color={COLORS.outline} />
                <AppText
                  variant="body-md"
                  color={COLORS.onSurfaceVariant}
                  className="text-[13px]">
                  Gửi lại mã sau{' '}
                  <AppText
                    variant="body-md"
                    color={COLORS.primary}
                    className="font-bold text-[14px]">
                    {countdown}s
                  </AppText>
                </AppText>
              </View>
            ) : (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleResendOtp}
                className="flex-row items-center px-4 py-2.5 rounded-full border border-primary gap-1.5">
                <Ionicons name="refresh" size={15} color={COLORS.primary} />
                <AppText
                  variant="body-md"
                  color={COLORS.primary}
                  className="text-[13px] font-bold">
                  Gửi lại mã OTP
                </AppText>
              </TouchableOpacity>
            )}
          </View>

          {/* Nút xác nhận chính */}
          <AppButton
            variant="primary"
            label={isOtpComplete ? 'Xác Nhận & Tiếp Tục →' : 'Nhập đủ 6 số để tiếp tục'}
            loading={loading}
            disabled={!isOtpComplete}
            onPress={handleVerifyOtp}
          />

          {/* Ghi chú bảo mật */}
          <View className="flex-row items-center justify-center gap-1 mt-5">
            <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.outline} />
            <AppText
              variant="label-sm"
              color={COLORS.outline}
              className="text-[11px] text-center">
              Mã OTP có hiệu lực trong 5 phút và chỉ dùng 1 lần
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
