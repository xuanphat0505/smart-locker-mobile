import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Màn hình kiểm tra NativeWind Tailwind CSS hoạt động thành công
export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-900 items-center justify-center p-6">
      <View className="bg-sky-500/20 border border-sky-500 p-6 rounded-3xl items-center shadow-lg">
        <Text className="text-sky-400 font-extrabold text-2xl mb-2 text-center">
          🎉 NativeWind Tailwind CSS Success!
        </Text>
        <Text className="text-slate-300 text-sm text-center">
          Cấu hình Tailwind CSS cho React Native Expo đã hoạt động thành công.
        </Text>
      </View>
    </SafeAreaView>
  );
}
