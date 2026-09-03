import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Header chứa logo nhận diện thương hiệu và tiêu đề màn hình đăng nhập
export const LoginHeader: React.FC = () => {
  return (
    <View className="mb-8">
      <View className="flex-row items-center mb-5">
        <View className="w-10 h-10 rounded-md bg-primary items-center justify-center mr-3">
          <Ionicons name="cube" size={22} color="#FFFFFF" />
        </View>
        <View>
          <Text className="text-[20px] font-hanken-extrabold text-white tracking-[0.5px]">
            SMART LOCKER
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-subtle">
            Tủ Đồ Thông Minh Chung Cư
          </Text>
        </View>
      </View>

      <Text className="text-[26px] font-hanken-extrabold text-white mb-1">
        Đăng Nhập
      </Text>
      <Text className="text-[14px] font-hanken text-on-surface-variant">
        Nhập thông tin tài khoản của bạn để tiếp tục
      </Text>
    </View>
  );
};
