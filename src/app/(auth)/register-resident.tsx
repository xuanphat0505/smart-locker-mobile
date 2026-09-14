import React, { useState, useRef, useEffect } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  StepProgressBar,
  ResidentInfoStep,
  PasswordSecurityStep,
} from "@/components/molecules/auth";
import { evaluatePassword } from "@/utils/password";
import { useAuth } from "@/hooks/useAuth";
import { useBuildingSelection } from "@/hooks/useBuildingSelection";

// Màn hình Đăng Ký Cư Dân dạng Wizard 2 bước: Bước 1 Căn hộ & Tòa nhà -> Bước 2 Mật khẩu bảo mật
export default function RegisterResidentScreen() {
  const router = useRouter();
  const { registerResident, isLoading } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);

  // Hook quản lý danh sách tòa nhà và định vị GPS
  const {
    buildingOptions,
    selectedBuilding,
    setSelectedBuilding,
    isFetchingBuildings,
    isLocating,
    isGpsDetected,
    locationError,
    handleLocateNearby,
  } = useBuildingSelection();

  // Quản lý bước hiện tại
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Form states Bước 1 (Thông tin Cư dân & Căn hộ)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [apartment, setApartment] = useState("");

  // Form states Bước 2 (Bảo mật & Đăng nhập)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [keyboardBottomInset, setKeyboardBottomInset] = useState(32);

  // Đồng bộ lỗi định vị từ hook nếu có
  useEffect(() => {
    if (locationError) {
      setErrorMessage(locationError);
    }
  }, [locationError]);

  // Lắng nghe sự kiện bàn phím để tự động mở rộng khoảng đệm đáy và cuộn mượt mà
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardBottomInset(e.endCoordinates.height + 24);
      },
    );

    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardBottomInset(32);
      },
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Cuộn màn hình mượt mà xuống phía dưới khi bàn phím mở
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 200);
  };

  // Kiểm tra tính hợp lệ và chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !apartment.trim()) {
      setErrorMessage(
        "Please enter full name, phone number, and apartment unit",
      );
      return;
    }
    if (!selectedBuilding) {
      setErrorMessage("Please select your residential building");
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

  // Kiểm tra mật khẩu và hoàn tất gửi hồ sơ đăng ký ở Bước 2
  const handleCompleteRegister = async () => {
    if (!email.trim()) {
      setErrorMessage("Please enter your email address");
      return;
    }
    if (!selectedBuilding) {
      setErrorMessage("Invalid building selection");
      return;
    }
    const evaluation = evaluatePassword(password, confirmPassword);
    if (!evaluation.hasMinLength) {
      setErrorMessage("Password must be at least 8 characters");
      return;
    }
    if (!evaluation.hasUpperAndLower) {
      setErrorMessage("Password must contain both uppercase and lowercase letters");
      return;
    }
    if (!evaluation.hasNumber) {
      setErrorMessage("Password must contain at least 1 number");
      return;
    }
    if (!evaluation.isMatching) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setErrorMessage("");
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
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      // Tự động chuyển hướng ngay về màn hình Đăng Nhập kèm email điền sẵn và cờ vừa đăng ký
      router.replace({
        pathname: "/(auth)/login",
        params: {
          registeredEmail: email.trim(),
          apartment: apartment.trim(),
          justRegistered: "true",
        },
      } as any);
    } catch (err) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Registration failed. Please try again.");
      }
    }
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
            paddingBottom: keyboardBottomInset,
          }}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Thanh Tiến Trình và Nút Quay Lại */}
          <StepProgressBar
            currentStep={currentStep}
            step1Label="1. Resident Info"
            step2Label="2. Security Password"
            onBack={handlePrevStep}
            accentColor="primary"
          />

          {/* Nội Dung Bước 1: Thông Tin Cư Dân & Căn Hộ */}
          {currentStep === 1 && (
            <ResidentInfoStep
              name={name}
              setName={setName}
              phone={phone}
              setPhone={setPhone}
              apartment={apartment}
              setApartment={setApartment}
              selectedBuilding={selectedBuilding}
              setSelectedBuilding={setSelectedBuilding}
              buildingOptions={buildingOptions}
              isFetchingBuildings={isFetchingBuildings}
              isLocating={isLocating}
              isGpsDetected={isGpsDetected}
              errorMessage={errorMessage}
              onLocateNearby={handleLocateNearby}
              onNext={handleNextStep}
              onFocusField={scrollToBottom}
            />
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
              submitButtonTitle="COMPLETE REGISTRATION"
              onFocusField={scrollToBottom}
              onSubmit={handleCompleteRegister}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
