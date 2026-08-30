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
import Animated, { FadeInLeft } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { AppTextInput, GlowButton } from '@/components/atoms';
import {
  StepProgressBar,
  SelectPickerField,
  RegisterSuccessModal,
  PasswordSecurityStep,
  SelectOption,
} from '@/components/molecules/auth';
import { evaluatePassword } from '@/utils/password';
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

// Màn hình Đăng Ký Cư Dân dạng Wizard 2 bước tối ưu: Bước 1 Căn hộ -> Bước 2 Mật khẩu bảo mật
export default function RegisterResidentScreen() {
  const router = useRouter();
  const { registerResident, isLoading } = useAuth();

  // Ref quản lý ScrollView cuộn màn hình khi mở bàn phím
  const scrollViewRef = useRef<ScrollView>(null);

  // Quản lý bước hiện tại (1: Căn hộ & Danh tính, 2: Thiết lập Mật khẩu)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Refs điều hướng bàn phím Bước 1
  const phoneInputRef = useRef<TextInput>(null);
  const apartmentInputRef = useRef<TextInput>(null);

  // Form states Bước 1 (Thông tin Cư dân & Căn hộ)
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState<SelectOption>(SAMPLE_BUILDINGS[0]);
  const [apartment, setApartment] = useState('');

  // Form states Bước 2 (Bảo mật & Đăng nhập)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Cuộn màn hình mượt mà xuống phía dưới khi bàn phím mở
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  // Xử lý kiểm tra và chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !apartment.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ họ tên, số điện thoại và số căn hộ');
      return;
    }
    setErrorMessage('');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setCurrentStep(2);
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, 50);
  };

  // Xử lý quay lại bước trước hoặc thoát màn hình
  const handlePrevStep = () => {
    setErrorMessage('');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    if (currentStep === 2) {
      setCurrentStep(1);
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: false });
      }, 50);
    } else {
      router.back();
    }
  };

  // Xử lý hoàn tất đăng ký ở Bước 2
  const handleCompleteRegister = async () => {
    if (!email.trim()) {
      setErrorMessage('Vui lòng nhập địa chỉ email');
      return;
    }
    const evaluation = evaluatePassword(password, confirmPassword);
    if (!evaluation.hasMinLength) {
      setErrorMessage('Mật khẩu phải có tối thiểu 8 ký tự');
      return;
    }
    if (!evaluation.hasUpperAndLower) {
      setErrorMessage('Mật khẩu phải chứa cả chữ hoa và chữ thường');
      return;
    }
    if (!evaluation.hasNumber) {
      setErrorMessage('Mật khẩu phải chứa ít nhất 1 chữ số');
      return;
    }
    if (!evaluation.isMatching) {
      setErrorMessage('Mật khẩu xác nhận không trùng khớp');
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
          ref={scrollViewRef}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: 24,
          }}
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Thanh Tiến Trình và Nút Quay Lại */}
          <StepProgressBar
            currentStep={currentStep}
            step1Label="1. Thông tin cư dân"
            step2Label="2. Thiết lập mật khẩu"
            onBack={handlePrevStep}
            accentColor="primary"
          />

          {/* Nội Dung Bước 1: Thông Tin Cư Dân & Căn Hộ */}
          {currentStep === 1 && (
            <Animated.View entering={FadeInLeft.duration(260)} key="step-1">
              <View className="mb-6">
                <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
                  Đăng Ký Cư Dân
                </Text>
                <Text className="text-[14px] font-hanken text-on-surface-variant">
                  Nhập thông tin cá nhân và liên kết căn hộ của bạn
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
                onSubmitEditing={() => {
                  apartmentInputRef.current?.focus();
                  scrollToBottom();
                }}
                blurOnSubmit={false}
              />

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
                onFocus={scrollToBottom}
                returnKeyType="done"
                onSubmitEditing={handleNextStep}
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

              {/* Nút Tiếp Tục */}
              <GlowButton
                title="TIẾP TỤC"
                rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
                onPress={handleNextStep}
              />
            </Animated.View>
          )}

          {/* Nội Dung Bước 2: Thiết Lập Email & Mật Khẩu Bảo Mật */}
          {currentStep === 2 && (
            <PasswordSecurityStep
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
              errorMessage={errorMessage}
              isLoading={isLoading}
              submitButtonTitle="HOÀN TẤT ĐĂNG KÝ"
              onFocusField={scrollToBottom}
              onSubmit={handleCompleteRegister}
            />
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
