import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

// Header chứa logo nhận diện thương hiệu và tiêu đề màn hình đăng nhập
export const LoginHeader: React.FC = () => {
  return (
    <View className="mb-8">
      <View className="flex-row items-center mb-5">
        <View className="w-10 h-10 rounded-xl bg-primary items-center justify-center mr-3">
          <Ionicons name="cube" size={22} color={COLORS.onPrimary} />
        </View>
        <View>
          <Text className="text-[20px] font-hanken-extrabold text-slate-900 tracking-[0.5px]">
            SMART LOCKER
          </Text>
          <Text className="text-[12px] font-geist text-slate-500">
            Intelligent Parcel Terminal
          </Text>
        </View>
      </View>

      <Text className="text-[26px] font-hanken-extrabold text-slate-900 mb-1">
        Sign In
      </Text>
      <Text className="text-[14px] font-hanken text-slate-500">
        Enter your account credentials to continue
      </Text>
    </View>
  );
};
