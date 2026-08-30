import React, { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInLeft } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { AppTextInput, GlowButton } from "@/components/atoms";
import {
  StepProgressBar,
  SelectPickerField,
  RegisterSuccessModal,
  PasswordSecurityStep,
  SelectOption,
} from "@/components/molecules/auth";
import { evaluatePassword } from "@/utils/password";
import { COLORS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

// Danh sách các hãng vận chuyển phổ biến
const SAMPLE_CARRIERS: SelectOption[] = [
  { id: "spx", name: "Shopee Xpress (SPX)" },
  { id: "ghtk", name: "Giao Hàng Tiết Kiệm (GHTK)" },
  { id: "viettel_post", name: "Viettel Post" },
  { id: "ghn", name: "Giao Hàng Nhanh (GHN)" },
  { id: "jt_express", name: "J&T Express" },
  { id: "ninja_van", name: "Ninja Van" },
  { id: "lazada", name: "Lazada Logistics" },
  { id: "other", name: "Đơn vị vận chuyển khác" },
];

// Màn hình Đăng Ký Shipper dạng Wizard 2 bước tối ưu: Bước 1 Giao vận -> Bước 2 Mật khẩu bảo mật
export default function RegisterShipperScreen() {
  const router = useRouter();
  const { registerShipper, isLoading } = useAuth();

  // Ref quản lý ScrollView cuộn màn hình khi mở bàn phím
  const scrollViewRef = useRef<ScrollView>(null);

  // Quản lý bước hiện tại (1: Tài xế & Giao vận, 2: Thiết lập Mật khẩu)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Refs điều hướng bàn phím Bước 1
  const phoneInputRef = useRef<TextInput>(null);

  // Form states Bước 1 (Thông tin Tài xế & Hãng vận chuyển)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState<SelectOption>(
    SAMPLE_CARRIERS[0],
  );

  // Form states Bước 2 (Bảo mật & Đăng nhập)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Cuộn màn hình mượt mà xuống phía dưới khi bàn phím mở
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  // Xử lý kiểm tra và chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !selectedCarrier) {
      setErrorMessage(
        "Vui lòng nhập đầy đủ họ tên, số điện thoại và chọn hãng vận chuyển",
      );
      return;
    }
    setErrorMessage("");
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
    setErrorMessage("");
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
      setErrorMessage("Vui lòng nhập địa chỉ email");
      return;
    }
    const evaluation = evaluatePassword(password, confirmPassword);
    if (!evaluation.hasMinLength) {
      setErrorMessage("Mật khẩu phải có tối thiểu 8 ký tự");
      return;
    }
    if (!evaluation.hasUpperAndLower) {
      setErrorMessage("Mật khẩu phải chứa cả chữ hoa và chữ thường");
      return;
    }
    if (!evaluation.hasNumber) {
      setErrorMessage("Mật khẩu phải chứa ít nhất 1 chữ số");
      return;
    }
    if (!evaluation.isMatching) {
      setErrorMessage("Mật khẩu xác nhận không trùng khớp");
      return;
    }

    setErrorMessage("");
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
        setErrorMessage("Đăng ký không thành công, vui lòng thử lại.");
      }
    }
  };

  // Điều hướng về trang đăng nhập sau khi hoàn tất
  const handleGoToLogin = () => {
    setShowSuccessModal(false);
    router.replace("/(auth)/login" as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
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
            step1Label="1. Thông tin tài xế"
            step2Label="2. Thiết lập mật khẩu"
            onBack={handlePrevStep}
            accentColor="success"
          />

          {/* Nội Dung Bước 1: Thông Tin Tài Xế & Đơn Vị Giao Vận */}
          {currentStep === 1 && (
            <Animated.View entering={FadeInLeft.duration(260)} key="step-1">
              <View className="mb-6">
                <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
                  Đăng Ký Shipper
                </Text>
                <Text className="text-[14px] font-hanken text-on-surface-variant">
                  Nhập thông tin tài xế và chọn đơn vị vận chuyển của bạn
                </Text>
              </View>

              <AppTextInput
                label="Họ và tên tài xế"
                leftIcon="person-outline"
                placeholder="Ví dụ: Trần Văn B"
                value={name}
                onChangeText={setName}
                returnKeyType="next"
                onSubmitEditing={() => phoneInputRef.current?.focus()}
                blurOnSubmit={false}
              />

              <AppTextInput
                ref={phoneInputRef}
                label="Số điện thoại liên hệ"
                leftIcon="call-outline"
                placeholder="Ví dụ: 0987 654 321"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                returnKeyType="done"
                onSubmitEditing={handleNextStep}
              />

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
                * Tài khoản đối tác vận chuyển được kích hoạt ngay sau khi hoàn
                tất đăng ký để gửi hàng vào tủ.
              </Text>

              {/* Thông báo lỗi nếu có */}
              {!!errorMessage && (
                <View className="flex-row items-center bg-error-container p-3 rounded-md mb-4 border border-error/20">
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={COLORS.error}
                  />
                  <Text className="text-[13px] font-hanken text-error ml-2 flex-1">
                    {errorMessage}
                  </Text>
                </View>
              )}

              {/* Nút Tiếp Tục */}
              <GlowButton
                title="TIẾP TỤC"
                rightIcon={
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                }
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
              submitButtonTitle="HOÀN TẤT ĐĂNG KÝ SHIPPER"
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
            Tài khoản đối tác vận chuyển{" "}
            <Text className="text-success font-hanken-bold">
              {selectedCarrier.name}
            </Text>{" "}
            đã được kích hoạt thành công. Vui lòng đăng nhập để bắt đầu giao
            hàng.
          </>
        }
        onGoToLogin={handleGoToLogin}
      />
    </SafeAreaView>
  );
}
