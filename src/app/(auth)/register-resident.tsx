import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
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
import { buildingApi } from '@/apis/buildingApi';

// Định dạng khoảng cách hiển thị thân thiện (mét hoặc kilômét)
const formatDistance = (meters?: number): string => {
  if (meters === undefined || meters === null) return '';
  if (meters < 1000) {
    return ` (~${Math.round(meters)}m)`;
  }
  return ` (~${(meters / 1000).toFixed(1)}km)`;
};

// Màn hình Đăng Ký Cư Dân dạng Wizard 2 bước: Bước 1 Căn hộ & Tòa nhà -> Bước 2 Mật khẩu bảo mật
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
  const [buildingOptions, setBuildingOptions] = useState<SelectOption[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<SelectOption | null>(null);
  const [isFetchingBuildings, setIsFetchingBuildings] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [isGpsDetected, setIsGpsDetected] = useState(false);
  const [apartment, setApartment] = useState('');

  // Form states Bước 2 (Bảo mật & Đăng nhập)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [keyboardBottomInset, setKeyboardBottomInset] = useState(32);

  // Lắng nghe sự kiện bàn phím để tự động mở rộng khoảng đệm đáy và cuộn mượt mà
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        const height = e.endCoordinates.height;
        setKeyboardBottomInset(height + 24);
      }
    );

    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardBottomInset(32);
      }
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Tải danh sách tòa nhà thực tế từ API Backend ngay khi mở màn hình (không cần xin quyền GPS)
  useEffect(() => {
    let isMounted = true;

    const loadInitialBuildings = async () => {
      try {
        setIsFetchingBuildings(true);
        const buildings = await buildingApi.getBuildings();
        if (isMounted && Array.isArray(buildings) && buildings.length > 0) {
          const options: SelectOption[] = buildings.map((b) => ({
            id: b._id,
            name: `${b.name} (${b.code})`,
          }));
          setBuildingOptions(options);
          setSelectedBuilding(options[0]);
        }
      } catch {
        if (isMounted) {
          setErrorMessage('Không thể tải danh sách tòa nhà từ máy chủ. Vui lòng thử lại.');
        }
      } finally {
        if (isMounted) {
          setIsFetchingBuildings(false);
        }
      }
    };

    loadInitialBuildings();

    return () => {
      isMounted = false;
    };
  }, []);

  // Xử lý định vị GPS khi người dùng chủ động bấm nút "Tìm gần tôi"
  const handleLocateNearby = async () => {
    try {
      setIsLocating(true);
      setErrorMessage('');

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMessage('Vui lòng cấp quyền vị trí trong Cài đặt để tìm tòa nhà gần bạn');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const nearbyBuildings = await buildingApi.getNearbyBuildings(
        location.coords.latitude,
        location.coords.longitude,
        15000, // Bán kính tìm kiếm 15km
      );

      if (nearbyBuildings && nearbyBuildings.length > 0) {
        const options: SelectOption[] = nearbyBuildings.map((b) => ({
          id: b._id,
          name: `${b.name} (${b.code})${formatDistance(b.distance)}`,
        }));
        setBuildingOptions(options);
        setSelectedBuilding(options[0]);
        setIsGpsDetected(true);
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}
      } else {
        setErrorMessage('Không tìm thấy tòa nhà nào trong bán kính 15km quanh bạn');
      }
    } catch {
      setErrorMessage('Không thể xác định vị trí hiện tại, vui lòng chọn thủ công trong danh sách');
    } finally {
      setIsLocating(false);
    }
  };

  // Cuộn màn hình mượt mà xuống phía dưới khi bàn phím mở
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 200);
  };

  // Xử lý kiểm tra và chuyển từ Bước 1 sang Bước 2
  const handleNextStep = () => {
    if (!name.trim() || !phone.trim() || !apartment.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ họ tên, số điện thoại và số căn hộ');
      return;
    }
    if (!selectedBuilding) {
      setErrorMessage('Vui lòng chọn tòa nhà / chung cư sinh sống');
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
    if (!selectedBuilding) {
      setErrorMessage('Thông tin tòa nhà không hợp lệ');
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
            paddingBottom: keyboardBottomInset,
          }}
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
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

              {/* Thanh Tiêu Đề Chọn Tòa Nhà Kèm Nút Định Vị GPS Chủ Động */}
              <View className="flex-row items-center justify-between mb-1.5 ml-1">
                <Text className="text-[13px] font-hanken-bold text-on-surface">
                  Tòa nhà / Chung cư sinh sống
                </Text>
                <TouchableOpacity
                  onPress={handleLocateNearby}
                  disabled={isLocating || isFetchingBuildings}
                  className="flex-row items-center bg-primary/10 px-2.5 py-1 rounded-full border border-primary/30"
                  activeOpacity={0.7}
                >
                  {isLocating ? (
                    <>
                      <ActivityIndicator size="small" color={COLORS.primary} />
                      <Text className="text-[12px] font-hanken-bold text-primary ml-1.5">
                        Đang định vị...
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons
                        name={isGpsDetected ? 'navigate' : 'locate-outline'}
                        size={14}
                        color={COLORS.primary}
                      />
                      <Text className="text-[12px] font-hanken-bold text-primary ml-1">
                        {isGpsDetected ? 'Đã định vị' : 'Tìm gần tôi'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              {/* Chọn Tòa Nhà Dropdown Picker */}
              {isFetchingBuildings ? (
                <View className="mb-4 bg-surface-container/60 border border-outline/30 rounded-md p-4 flex-row items-center justify-between h-[52px]">
                  <View className="flex-row items-center flex-1">
                    <Ionicons name="business-outline" size={20} color={COLORS.primary} />
                    <Text className="text-[14px] font-hanken text-on-surface-variant ml-2.5" numberOfLines={1}>
                      Đang tải danh sách tòa nhà...
                    </Text>
                  </View>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                </View>
              ) : (
                <SelectPickerField
                  label=""
                  leftIcon="business-outline"
                  modalTitle="Chọn Tòa Nhà"
                  options={buildingOptions}
                  selectedValue={selectedBuilding || buildingOptions[0]}
                  onSelect={setSelectedBuilding}
                  accentColor="primary"
                />
              )}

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
                disabled={isFetchingBuildings}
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
            Hồ sơ cư dân căn hộ <Text className="text-primary font-hanken-bold">{apartment}</Text> ({selectedBuilding?.name}) đã được gửi tới Ban Quản Lý. Vui lòng đăng nhập để bắt đầu.
          </>
        }
        onGoToLogin={handleGoToLogin}
      />
    </SafeAreaView>
  );
}
