import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { AppTextInput, GlowButton } from '@/components/atoms';
import {
  StepProgressBar,
  SelectPickerField,
  RegisterSuccessModal,
  AccountInfoStep,
  SelectOption,
} from '@/components/molecules/auth';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

// Danh sách tòa nhà mẫu
const SAMPLE_BUILDINGS: SelectOption[] = [
  { id: '6543210fedcba98765432101', name: 'Vinhomes Grand Park — Tòa S1.01' },
  { id: '6543210fedcba98765432102', name: 'Masteri Thảo Điền — Tháp A' },
  { id: '6543210fedcba98765432103', name: 'Sunwah Pearl — Golden House' },
  { id: '6543210fedcba98765432104', name: 'The Manor — Tháp Sapphire' },
  { id: '6543210fedcba98765432105', name: 'Saigon Pearl — Tòa Topaz 1' },
];

// Màn hình Đăng Ký Cư Dân dạng Wizard tái sử dụng các component auth chuyên biệt
export default function RegisterResidentScreen() {
  const router = useRouter();
  const { registerResident, isLoading } = useAuth();
  const apartmentInputRef = useRef<TextInput>(null);

  // Quản lý bước hiện tại (1: Tài khoản, 2: Căn hộ)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [selectedBuilding, setSelectedBuilding] = useState<SelectOption>(SAMPLE_BUILDINGS[0]);
  const [apartment, setApartment] = useState('');

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Xử lý chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ thông tin cá nhân và mật khẩu');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    setErrorMessage('');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setCurrentStep(2);
  };

  // Xử lý quay lại bước trước hoặc thoát màn hình
  const handlePrevStep = () => {
    setErrorMessage('');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    if (currentStep === 2) {
      setCurrentStep(1);
    } else {
      router.back();
    }
  };

  // Xử lý hoàn tất đăng ký ở Bước 2
  const handleCompleteRegister = async () => {
    if (!apartment.trim()) {
      setErrorMessage('Vui lòng nhập số căn hộ của bạn');
      return;
    }
    setErrorMessage('');
    try {
      await registerResident({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        phone: phone.trim(),
        buildingId: selectedBuilding.id,
        apartment: apartment.trim(),
      });
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
      setShowSuccessModal(true);
    } catch (err) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Đăng ký không thành công, vui lòng thử lại.');
      }
    }
  };

  // Điều hướng về trang đăng nhập sau khi hoàn tất
  const handleGoToLogin = () => {
    setShowSuccessModal(false);
    router.replace('/(auth)/login' as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 }}
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Thanh Tiến Trình và Nút Quay Lại */}
          <StepProgressBar
            currentStep={currentStep}
            step1Label="1. Thông tin tài khoản"
            step2Label="2. Tòa nhà & Căn hộ"
            onBack={handlePrevStep}
            accentColor="primary"
          />

          {/* Nội Dung Bước 1: Thông Tin Tài Khoản */}
          {currentStep === 1 && (
            <AccountInfoStep
              title="Đăng Ký Cư Dân"
              subtitle="Thiết lập thông tin cá nhân và mật khẩu đăng nhập"
              name={name}
              setName={setName}
              phone={phone}
              setPhone={setPhone}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              errorMessage={errorMessage}
              onNext={handleNextStep}
            />
          )}

          {/* Nội Dung Bước 2: Tòa Nhà & Căn Hộ */}
          {currentStep === 2 && (
            <Animated.View entering={FadeInRight.duration(260)} key="step-2">
              <View className="mb-6">
                <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
                  Địa Chỉ Căn Hộ
                </Text>
                <Text className="text-[14px] font-hanken text-on-surface-variant">
                  Liên kết tòa nhà để nhận bưu phẩm vào tủ thông minh
                </Text>
              </View>

              {/* Chọn Tòa Nhà Dropdown Picker */}
              <SelectPickerField
                label="Tòa nhà / Chung cư sinh sống"
                leftIcon="business-outline"
                modalTitle="Chọn Tòa Nhà"
                options={SAMPLE_BUILDINGS}
                selectedValue={selectedBuilding}
                onSelect={setSelectedBuilding}
                accentColor="primary"
              />

              {/* Số Căn Hộ */}
              <AppTextInput
                ref={apartmentInputRef}
                label="Số căn hộ"
                leftIcon="location-outline"
                placeholder="Ví dụ: A1204, B0502..."
                value={apartment}
                onChangeText={setApartment}
                returnKeyType="done"
                onSubmitEditing={handleCompleteRegister}
              />

              <Text className="text-[12px] font-hanken text-on-surface-subtle -mt-2 mb-6 ml-1 leading-[18px]">
                * Ban Quản Lý tòa nhà sẽ xác minh số căn hộ để kích hoạt quyền nhận hàng tại tủ locker.
              </Text>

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
                title={isLoading ? 'ĐANG ĐĂNG KÝ...' : 'HOÀN TẤT ĐĂNG KÝ'}
                rightIcon={<Ionicons name="checkmark-circle" size={18} color="#FFF" />}
                onPress={handleCompleteRegister}
                disabled={isLoading}
              />
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal Thông Báo Đăng Ký Thành Công */}
      <RegisterSuccessModal
        visible={showSuccessModal}
        description={
          <>
            Hồ sơ cư dân căn hộ <Text className="text-primary font-hanken-bold">{apartment}</Text> ({selectedBuilding.name}) đã được gửi tới Ban Quản Lý. Vui lòng đăng nhập để bắt đầu.
          </>
        }
        onGoToLogin={handleGoToLogin}
      />
    </SafeAreaView>
  );
}
