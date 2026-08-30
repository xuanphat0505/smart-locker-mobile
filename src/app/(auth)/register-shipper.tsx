import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { GlowButton } from '@/components/atoms';
import {
  StepProgressBar,
  SelectPickerField,
  RegisterSuccessModal,
  AccountInfoStep,
  SelectOption,
} from '@/components/molecules/auth';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

// Danh sách các hãng vận chuyển phổ biến
const SAMPLE_CARRIERS: SelectOption[] = [
  { id: 'spx', name: 'Shopee Xpress (SPX)' },
  { id: 'ghtk', name: 'Giao Hàng Tiết Kiệm (GHTK)' },
  { id: 'viettel_post', name: 'Viettel Post' },
  { id: 'ghn', name: 'Giao Hàng Nhanh (GHN)' },
  { id: 'jt_express', name: 'J&T Express' },
  { id: 'ninja_van', name: 'Ninja Van' },
  { id: 'lazada', name: 'Lazada Logistics' },
  { id: 'other', name: 'Đơn vị vận chuyển khác' },
];

// Màn hình Đăng Ký Shipper dạng Wizard tái sử dụng các component auth chuyên biệt
export default function RegisterShipperScreen() {
  const router = useRouter();
  const { registerShipper, isLoading } = useAuth();

  // Quản lý bước hiện tại (1: Tài khoản, 2: Giao vận)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [selectedCarrier, setSelectedCarrier] = useState<SelectOption>(SAMPLE_CARRIERS[0]);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Xử lý chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ thông tin tài xế và mật khẩu');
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
    if (!selectedCarrier) {
      setErrorMessage('Vui lòng chọn đơn vị vận chuyển');
      return;
    }
    setErrorMessage('');
    try {
      await registerShipper({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        phone: phone.trim(),
        carrierName: selectedCarrier.name,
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
            step1Label="1. Thông tin tài xế"
            step2Label="2. Đơn vị giao vận"
            onBack={handlePrevStep}
            accentColor="success"
          />

          {/* Nội Dung Bước 1: Thông Tin Tài Khoản */}
          {currentStep === 1 && (
            <AccountInfoStep
              title="Đăng Ký Shipper"
              subtitle="Thiết lập thông tin tài xế và mật khẩu đăng nhập"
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

          {/* Nội Dung Bước 2: Đơn Vị Vận Chuyển */}
          {currentStep === 2 && (
            <Animated.View entering={FadeInRight.duration(260)} key="step-2">
              <View className="mb-6">
                <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
                  Đơn Vị Giao Vận
                </Text>
                <Text className="text-[14px] font-hanken text-on-surface-variant">
                  Chọn hãng giao hàng bạn đang làm việc
                </Text>
              </View>

              {/* Chọn Hãng Giao Vận Dropdown Picker */}
              <SelectPickerField
                label="Hãng vận chuyển"
                leftIcon="cube-outline"
                modalTitle="Chọn Đơn Vị Vận Chuyển"
                options={SAMPLE_CARRIERS}
                selectedValue={selectedCarrier}
                onSelect={setSelectedCarrier}
                accentColor="success"
              />

              <Text className="text-[12px] font-hanken text-on-surface-subtle mb-6 ml-1 leading-[18px]">
                * Tài khoản đối tác vận chuyển được kích hoạt ngay sau khi hoàn tất đăng ký để gửi hàng vào tủ.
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
                title={isLoading ? 'ĐANG ĐĂNG KÝ...' : 'HOÀN TẤT ĐĂNG KÝ SHIPPER'}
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
            Tài khoản đối tác vận chuyển <Text className="text-success font-hanken-bold">{selectedCarrier.name}</Text> đã được kích hoạt thành công. Vui lòng đăng nhập để bắt đầu giao hàng.
          </>
        }
        onGoToLogin={handleGoToLogin}
      />
    </SafeAreaView>
  );
}
