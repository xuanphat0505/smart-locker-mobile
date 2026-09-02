import React from "react";
import { View, Text } from "react-native";
import { ToastConfig, BaseToastProps } from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";

// Cấu hình giao diện Toast thông báo tùy chỉnh theo ngôn ngữ thiết kế Dark OLED
export const toastConfig: ToastConfig = {
  // Giao diện thông báo thành công
  success: (props: BaseToastProps) => (
    <View className="w-[92%] bg-[#181B22] border border-[#10B981]/50 rounded-[16px] px-4 py-3 flex-row items-center shadow-2xl">
      <View className="w-8 h-8 rounded-full bg-[#10B981]/15 justify-center items-center mr-3 border border-[#10B981]/30">
        <Ionicons name="checkmark-circle" size={20} color="#10B981" />
      </View>
      <View className="flex-1">
        {props.text1 ? (
          <Text className="text-[13px] font-hanken-bold text-white mb-0.5">
            {props.text1}
          </Text>
        ) : null}
        {props.text2 ? (
          <Text className="text-[11px] font-geist text-[#94A3B8] leading-[16px]">
            {props.text2}
          </Text>
        ) : null}
      </View>
    </View>
  ),

  // Giao diện thông báo lỗi hoặc cảnh báo
  error: (props: BaseToastProps) => (
    <View className="w-[92%] bg-[#181B22] border border-[#EF4444]/50 rounded-[16px] px-4 py-3 flex-row items-center shadow-2xl">
      <View className="w-8 h-8 rounded-full bg-[#EF4444]/15 justify-center items-center mr-3 border border-[#EF4444]/30">
        <Ionicons name="alert-circle" size={20} color="#EF4444" />
      </View>
      <View className="flex-1">
        {props.text1 ? (
          <Text className="text-[13px] font-hanken-bold text-white mb-0.5">
            {props.text1}
          </Text>
        ) : null}
        {props.text2 ? (
          <Text className="text-[11px] font-geist text-[#94A3B8] leading-[16px]">
            {props.text2}
          </Text>
        ) : null}
      </View>
    </View>
  ),

  // Giao diện thông báo thông tin hoặc trạng thái chờ
  info: (props: BaseToastProps) => (
    <View className="w-[92%] bg-[#181B22] border border-[#FF6B00]/50 rounded-[16px] px-4 py-3 flex-row items-center shadow-2xl">
      <View className="w-8 h-8 rounded-full bg-[#FF6B00]/15 justify-center items-center mr-3 border border-[#FF6B00]/30">
        <Ionicons name="information-circle" size={20} color="#FF6B00" />
      </View>
      <View className="flex-1">
        {props.text1 ? (
          <Text className="text-[13px] font-hanken-bold text-white mb-0.5">
            {props.text1}
          </Text>
        ) : null}
        {props.text2 ? (
          <Text className="text-[11px] font-geist text-[#94A3B8] leading-[16px]">
            {props.text2}
          </Text>
        ) : null}
      </View>
    </View>
  ),
};
