import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { PageHeader } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { AppInput } from '@/components/atoms/AppInput';
import { AppButton } from '@/components/atoms/AppButton';
import { useAuthStore, UserRole } from '@/src/store/useAuthStore';
import { COLORS } from '@/constants/theme';

// Màn hình Đăng Ký tài khoản phân loại theo vai trò Cư Dân và Shipper sử dụng Tailwind CSS
export default function RegisterScreen() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [role, setRole] = useState<UserRole>('RESIDENT');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [extraInfo, setExtraInfo] = useState('');
  const [shipperCode, setShipperCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Xử lý tạo tài khoản mới và chuyển sang xác thực OTP hoặc trang chủ
  const handleRegister = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login(role, phone || '0987 654 321');
      router.push({
        pathname: '/(auth)/otp' as any,
        params: { phone: phone || '0987 654 321', role, isNewUser: 'true' },
      });
    }, 600);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header quay lại */}
      <PageHeader
        title="Tạo Tài Khoản"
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
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: 40,
          }}>
          {/* Tiêu đề trang */}
          <View className="mb-5">
            <AppText
              variant="headline-lg"
              color={COLORS.onSurface}
              className="text-[22px] font-extrabold mb-1">
              Bắt đầu với Smart Locker
            </AppText>
            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[13px] leading-5">
              Chọn đúng vai trò của bạn để nhận dịch vụ tối ưu nhất
            </AppText>

            {/* Phân loại vai trò Segmented Control */}
            <View className="flex-row bg-surface-container-low p-1.5 rounded-xl mt-4 border border-surface-container">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setRole('RESIDENT')}
                className={`flex-1 py-2.5 rounded-lg items-center ${
                  role === 'RESIDENT' ? 'bg-primary' : 'bg-transparent'
                }`}>
                <AppText
                  variant="label-sm"
                  color={role === 'RESIDENT' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
                  className="font-bold text-[13px]">
                  🏢 Cư Dân (Resident)
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setRole('SHIPPER')}
                className={`flex-1 py-2.5 rounded-lg items-center ${
                  role === 'SHIPPER' ? 'bg-primary' : 'bg-transparent'
                }`}>
                <AppText
                  variant="label-sm"
                  color={role === 'SHIPPER' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
                  className="font-bold text-[13px]">
                  🚚 Shipper (Giao Hàng)
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Form nhập thông tin theo vai trò */}
          <View className="w-full">
            <AppInput
              label="Họ và tên"
              placeholder="VD: Nguyễn Văn A"
              value={fullName}
              onChangeText={setFullName}
              prefixIcon={<Ionicons name="person-outline" size={20} color={COLORS.outline} />}
            />

            <AppInput
              label="Số điện thoại"
              placeholder="VD: 0987 654 321"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              prefixIcon={<Ionicons name="call-outline" size={20} color={COLORS.outline} />}
            />

            {role === 'RESIDENT' ? (
              <AppInput
                label="Căn hộ / Tòa nhà"
                placeholder="VD: Căn hộ 12B - Tòa A Green Park"
                value={extraInfo}
                onChangeText={setExtraInfo}
                prefixIcon={<Ionicons name="home-outline" size={20} color={COLORS.outline} />}
              />
            ) : (
              <>
                <AppInput
                  label="Đơn vị giao vận"
                  placeholder="VD: GHTK, GHN, Shopee Xpress..."
                  value={extraInfo}
                  onChangeText={setExtraInfo}
                  prefixIcon={<MaterialCommunityIcons name="truck-outline" size={20} color={COLORS.outline} />}
                />
                <AppInput
                  label="Mã số nhân viên (Nếu có)"
                  placeholder="VD: #GH-8829"
                  value={shipperCode}
                  onChangeText={setShipperCode}
                  prefixIcon={<Ionicons name="card-outline" size={20} color={COLORS.outline} />}
                />
              </>
            )}

            <AppInput
              label="Mật khẩu"
              placeholder="Tối thiểu 6 ký tự"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              prefixIcon={<Ionicons name="key-outline" size={20} color={COLORS.outline} />}
            />

            <AppInput
              label="Xác nhận mật khẩu"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              prefixIcon={<Ionicons name="shield-checkmark-outline" size={20} color={COLORS.outline} />}
            />
          </View>

          {/* Nút Tạo tài khoản */}
          <View className="w-full mt-5">
            <AppButton
              variant="primary"
              label="Tạo Tài Khoản →"
              loading={loading}
              onPress={handleRegister}
            />
          </View>

          {/* Footer chuyển sang Đăng nhập */}
          <View className="flex-row items-center justify-center mt-6">
            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[13px]">
              Đã có tài khoản?{' '}
            </AppText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.back()}>
              <AppText
                variant="body-md"
                color={COLORS.primary}
                className="text-[13px] font-bold underline">
                Đăng nhập ngay
              </AppText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
