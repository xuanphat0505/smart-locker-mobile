import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface StepProgressBarProps {
  currentStep: number;
  step1Label: string;
  step2Label: string;
  step3Label?: string;
  onBack: () => void;
  accentColor?: "primary" | "success";
}

// Thanh tiến trình phân đoạn 2 hoặc 3 bước kèm nút quay lại
export const StepProgressBar: React.FC<StepProgressBarProps> = ({
  currentStep,
  step1Label,
  step2Label,
  step3Label,
  onBack,
  accentColor = "primary",
}) => {
  const isPrimary = accentColor === "primary";
  const activeBgClass = isPrimary ? "bg-primary" : "bg-success";
  const activeTextClass = isPrimary ? "text-primary" : "text-success";
  const hasStep3 = Boolean(step3Label);

  return (
    <View className="mb-6">
      {/* Nút Quay Lại */}
      <View className="flex-row items-center justify-between mb-5">
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200"
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Thanh vạch tiến trình */}
      <View className="flex-row gap-2 h-1.5 mb-2">
        <View
          className={`flex-1 rounded-full ${
            currentStep >= 1 ? activeBgClass : "bg-slate-200"
          }`}
        />
        <View
          className={`flex-1 rounded-full ${
            currentStep >= 2 ? activeBgClass : "bg-slate-200"
          }`}
        />
        {hasStep3 && (
          <View
            className={`flex-1 rounded-full ${
              currentStep >= 3 ? activeBgClass : "bg-slate-200"
            }`}
          />
        )}
      </View>

      {/* Nhãn văn bản từng bước */}
      <View className="flex-row justify-between">
        <Text className={`text-[11px] font-geist ${activeTextClass}`}>
          {step1Label}
        </Text>
        <Text
          className={`text-[11px] font-geist ${
            currentStep >= 2 ? activeTextClass : "text-slate-400"
          }`}
        >
          {step2Label}
        </Text>
        {hasStep3 && (
          <Text
            className={`text-[11px] font-geist ${
              currentStep === 3 ? activeTextClass : "text-slate-400"
            }`}
          >
            {step3Label}
          </Text>
        )}
      </View>
    </View>
  );
};

