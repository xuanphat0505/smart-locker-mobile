import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ValidationState } from "./types";
import { COLORS } from "@/constants/theme";

interface ScannerHeaderProps {
  mode: "register" | "security";
  validationState: ValidationState;
  hasPreview: boolean;
  onCancel: () => void;
}

// Thanh tiêu đề phía trên gồm nút đóng hoặc quay lại và huy hiệu trạng thái quét
export const ScannerHeader: React.FC<ScannerHeaderProps> = ({
  mode,
  validationState,
  hasPreview,
  onCancel,
}) => {
  // Lấy biểu tượng và màu sắc trạng thái tương ứng
  const getStatusIconProps = () => {
    if (validationState === "success") {
      return { name: "checkmark-circle-outline" as const, color: COLORS.success };
    }
    if (validationState === "error") {
      return { name: "close-circle-outline" as const, color: COLORS.error };
    }
    if (hasPreview) {
      return { name: "eye-outline" as const, color: COLORS.outline };
    }
    return { name: "camera-outline" as const, color: COLORS.outline };
  };

  // Lấy văn bản nhãn tương ứng với từng trạng thái
  const getStatusLabel = () => {
    if (validationState === "validating") return "VALIDATING...";
    if (validationState === "error") return "VERIFICATION FAILED";
    if (validationState === "success") return "VALID";
    if (hasPreview) return "REVIEW PHOTO";
    return "FACE ID SCANNER";
  };

  const iconProps = getStatusIconProps();

  return (
    <View className="pt-12 px-5 pb-3 flex-row items-center justify-between z-10">
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onCancel}
        className="w-10 h-10 rounded-full bg-black/40 items-center justify-center border border-white/20"
      >
        <Ionicons
          name={mode === "security" ? "close" : "arrow-back"}
          size={20}
          color={COLORS.onPrimary}
        />
      </TouchableOpacity>

      <View className="flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/10">
        <Ionicons name={iconProps.name} size={14} color={iconProps.color} />
        <Text className="text-white text-[11px] font-hanken-bold tracking-wider">
          {getStatusLabel()}
        </Text>
      </View>

      <View className="w-10 h-10" />
    </View>
  );
};
