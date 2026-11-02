import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface AppErrorFallbackProps {
  error: Error;
  onRetry: () => void;
}

// Màn hình hiển thị khi một màn hình bị lỗi không mong muốn, thay cho màn hình trắng hoặc dừng ứng dụng
export const AppErrorFallback: React.FC<AppErrorFallbackProps> = ({ error, onRetry }) => (
  <View
    className="flex-1 items-center justify-center px-8"
    style={{ backgroundColor: COLORS.background }}
  >
    <View className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 items-center justify-center mb-4">
      <Ionicons name="alert-circle-outline" size={28} color={COLORS.primary} />
    </View>
    <Text className="text-[20px] font-hanken-extrabold text-slate-900 text-center mb-1.5">
      Something went wrong
    </Text>
    <Text className="text-[13px] font-hanken text-slate-500 text-center leading-5 max-w-[280px]">
      This screen hit an unexpected problem. Try again, and restart the app if it keeps happening.
    </Text>
    {__DEV__ ? (
      <Text
        className="text-[11px] font-geist-medium text-slate-400 text-center mt-3 max-w-[300px]"
        numberOfLines={4}
      >
        {error.message}
      </Text>
    ) : null}
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onRetry}
      accessibilityRole="button"
      className="mt-6 px-6 py-3.5 rounded-full bg-white border border-slate-200"
    >
      <Text className="text-[13px] font-hanken-bold text-slate-800">Try again</Text>
    </TouchableOpacity>
  </View>
);
