import React from "react";
import { View, Text } from "react-native";
import Toast, { ToastConfig, BaseToastProps } from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface BaseToastItemProps extends BaseToastProps {
  borderColor: string;
  badgeBg: string;
  badgeBorder: string;
  iconName: keyof typeof Ionicons.glyphMap;
  iconColor: string;
}

// Khung giao diện chung cho các toast thông báo 
export const BaseToastItem: React.FC<BaseToastItemProps> = ({
  text1,
  text2,
  borderColor,
  badgeBg,
  badgeBorder,
  iconName,
  iconColor,
}) => (
  <View
    className={`w-[92%] bg-[#181B22] border ${borderColor} rounded-[16px] px-4 py-3 flex-row items-center shadow-2xl`}
  >
    <View
      className={`w-8 h-8 rounded-full ${badgeBg} justify-center items-center mr-3 border ${badgeBorder}`}
    >
      <Ionicons name={iconName} size={20} color={iconColor} />
    </View>
    <View className="flex-1">
      {text1 ? (
        <Text className="text-[13px] font-hanken-bold text-white mb-0.5">
          {text1}
        </Text>
      ) : null}
      {text2 ? (
        <Text className="text-[11px] font-geist text-[#94A3B8] leading-[16px]">
          {text2}
        </Text>
      ) : null}
    </View>
  </View>
);

// Component thông báo thành công
export const SuccessToast: React.FC<BaseToastProps> = (props) => (
  <BaseToastItem
    {...props}
    borderColor="border-[#10B981]/50"
    badgeBg="bg-[#10B981]/15"
    badgeBorder="border-[#10B981]/30"
    iconName="checkmark-circle"
    iconColor={COLORS.success}
  />
);

// Component thông báo lỗi 
export const ErrorToast: React.FC<BaseToastProps> = (props) => (
  <BaseToastItem
    {...props}
    borderColor="border-[#EF4444]/50"
    badgeBg="bg-[#EF4444]/15"
    badgeBorder="border-[#EF4444]/30"
    iconName="alert-circle"
    iconColor={COLORS.error}
  />
);

// Component thông báo thông tin 
export const InfoToast: React.FC<BaseToastProps> = (props) => (
  <BaseToastItem
    {...props}
    borderColor="border-[#FF6B00]/50"
    badgeBg="bg-[#FF6B00]/15"
    badgeBorder="border-[#FF6B00]/30"
    iconName="information-circle"
    iconColor="#FF6B00"
  />
);

// Cấu hình bảng ánh xạ component 
export const toastConfig: ToastConfig = {
  success: (props) => <SuccessToast {...props} />,
  error: (props) => <ErrorToast {...props} />,
  info: (props) => <InfoToast {...props} />,
};

// Hàm tiện ích hiển thị thông báo thành công
export const showSuccessToast = (
  text1: string,
  text2?: string,
  visibilityTime: number = 4000,
) => {
  Toast.show({
    type: "success",
    text1,
    text2,
    visibilityTime,
  });
};

// Hàm tiện ích hiển thị thông báo lỗi
export const showErrorToast = (
  text1: string,
  text2?: string,
  visibilityTime: number = 4000,
) => {
  Toast.show({
    type: "error",
    text1,
    text2,
    visibilityTime,
  });
};

// Hàm tiện ích hiển thị thông báo thông tin
export const showInfoToast = (
  text1: string,
  text2?: string,
  visibilityTime: number = 4000,
) => {
  Toast.show({
    type: "info",
    text1,
    text2,
    visibilityTime,
  });
};
