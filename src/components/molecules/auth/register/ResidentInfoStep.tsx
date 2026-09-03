import React, { useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInLeft } from "react-native-reanimated";
import { AppTextInput, GlowButton } from "@/components/atoms";
import { SelectPickerField, SelectOption } from "@/components/molecules/auth";
import { COLORS } from "@/constants/theme";

interface ResidentInfoStepProps {
  name: string;
  setName: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  apartment: string;
  setApartment: (val: string) => void;
  selectedBuilding: SelectOption | null;
  setSelectedBuilding: (val: SelectOption) => void;
  buildingOptions: SelectOption[];
  isFetchingBuildings: boolean;
  isLocating: boolean;
  isGpsDetected: boolean;
  errorMessage?: string;
  onLocateNearby: () => void;
  onNext: () => void;
  onFocusField?: () => void;
}

// Bước 1: Thu thập thông tin cá nhân, tòa nhà và số căn hộ của cư dân
export const ResidentInfoStep: React.FC<ResidentInfoStepProps> = ({
  name,
  setName,
  phone,
  setPhone,
  apartment,
  setApartment,
  selectedBuilding,
  setSelectedBuilding,
  buildingOptions,
  isFetchingBuildings,
  isLocating,
  isGpsDetected,
  errorMessage,
  onLocateNearby,
  onNext,
  onFocusField,
}) => {
  const phoneInputRef = useRef<TextInput>(null);
  const apartmentInputRef = useRef<TextInput>(null);

  return (
    <Animated.View entering={FadeInLeft.duration(260)} key="step-1">
      <View className="mb-6">
        <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
          Đăng Ký Cư Dân
        </Text>
        <Text className="text-[14px] font-hanken text-on-surface-variant">
          Nhập thông tin cá nhân và liên kết căn hộ của bạn
        </Text>
      </View>

      {/* Họ và tên */}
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

      {/* Số điện thoại */}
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
          onFocusField?.();
        }}
        blurOnSubmit={false}
      />

      {/* Thanh chọn tòa nhà kèm nút định vị GPS */}
      <View className="flex-row items-center justify-between mb-1.5 ml-1">
        <Text className="text-[13px] font-hanken-bold text-on-surface">
          Tòa nhà / Chung cư sinh sống
        </Text>
        <TouchableOpacity
          onPress={onLocateNearby}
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
                name={isGpsDetected ? "navigate" : "locate-outline"}
                size={14}
                color={COLORS.primary}
              />
              <Text className="text-[12px] font-hanken-bold text-primary ml-1">
                {isGpsDetected ? "Đã định vị" : "Tìm gần tôi"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Dropdown danh sách tòa nhà */}
      {isFetchingBuildings ? (
        <View className="mb-4 bg-surface-container/60 border border-outline/30 rounded-md p-4 flex-row items-center justify-between h-[52px]">
          <View className="flex-row items-center flex-1">
            <Ionicons
              name="business-outline"
              size={20}
              color={COLORS.primary}
            />
            <Text
              className="text-[14px] font-hanken text-on-surface-variant ml-2.5"
              numberOfLines={1}
            >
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

      {/* Số căn hộ */}
      <AppTextInput
        ref={apartmentInputRef}
        label="Số căn hộ"
        leftIcon="location-outline"
        placeholder="Ví dụ: A1204, B0502..."
        value={apartment}
        onChangeText={setApartment}
        onFocus={onFocusField}
        returnKeyType="done"
        onSubmitEditing={onNext}
      />

      <Text className="text-[12px] font-hanken text-on-surface-subtle -mt-2 mb-6 ml-1 leading-[18px]">
        * Ban Quản Lý tòa nhà sẽ xác minh số căn hộ để kích hoạt quyền nhận hàng tại tủ locker.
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
        onPress={onNext}
        disabled={isFetchingBuildings}
      />
    </Animated.View>
  );
};
