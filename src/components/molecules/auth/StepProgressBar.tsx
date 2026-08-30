import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../../constants/theme";

interface StepProgressBarProps {
  currentStep: 1 | 2;
  step1Label: string;
  step2Label: string;
  onBack: () => void;
  accentColor?: "primary" | "success";
}

// Thanh tiến trình phân đoạn 2 bước kèm nút quay lại
export const StepProgressBar: React.FC<StepProgressBarProps> = ({
  currentStep,
  step1Label,
  step2Label,
  onBack,
  accentColor = "primary",
}) => {
  const isPrimary = accentColor === "primary";
  const activeBgClass = isPrimary ? "bg-primary" : "bg-success";
  const activeTextClass = isPrimary ? "text-primary" : "text-success";

  return (
    <View className="mb-6">
      {/* Nút Quay Lại */}
      <View className="flex-row items-center justify-between mb-5">
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface-elevated items-center justify-center border border-outline"
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.onBackground} />
        </TouchableOpacity>
      </View>

      {/* Thanh vạch tiến trình */}
      <View className="flex-row gap-2 h-1.5 mb-2">
        <View
          className={`flex-1 rounded-full ${
            currentStep >= 1 ? activeBgClass : "bg-surface-elevated"
          }`}
        />
        <View
          className={`flex-1 rounded-full ${
            currentStep === 2 ? activeBgClass : "bg-surface-elevated"
          }`}
        />
      </View>

      {/* Nhãn văn bản từng bước */}
      <View className="flex-row justify-between">
        <Text className={`text-[11px] font-geist ${activeTextClass}`}>
          {step1Label}
        </Text>
        <Text
          className={`text-[11px] font-geist ${
            currentStep === 2 ? activeTextClass : "text-on-surface-subtle"
          }`}
        >
          {step2Label}
        </Text>
      </View>
    </View>
  );
};
