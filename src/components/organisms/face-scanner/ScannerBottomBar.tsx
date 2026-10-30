import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ValidationState } from "./types";
import { COLORS } from "@/constants/theme";

interface ScannerBottomBarProps {
  previewUri: string | null;
  isCapturing: boolean;
  isSubmitting: boolean;
  validationState: ValidationState;
  mode: "register" | "security";
  onRetake: () => void;
  onConfirmFace: () => void;
  onCaptureFace: () => void;
  onSkip?: () => void;
}

// Thanh thao tác dưới chân màn hình gồm nút chụp, chụp lại, xác nhận hoặc bỏ qua
export const ScannerBottomBar: React.FC<ScannerBottomBarProps> = ({
  previewUri,
  isCapturing,
  isSubmitting,
  validationState,
  mode,
  onRetake,
  onConfirmFace,
  onCaptureFace,
  onSkip,
}) => {
  if (previewUri) {
    const isConfirmDisabled =
      isSubmitting ||
      validationState === "validating" ||
      validationState === "error";

    return (
      <View className="pb-10 px-6 pt-3 flex-row items-center gap-3">
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={isSubmitting || validationState === "validating"}
          onPress={onRetake}
          className="flex-1 bg-slate-800 py-3.5 rounded-2xl flex-row items-center justify-center border border-white/10"
        >
          <Ionicons
            name="refresh"
            size={18}
            color={COLORS.outline}
            style={{ marginRight: 6 }}
          />
          <Text className="text-slate-200 font-hanken-bold text-sm">
            RETAKE
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isConfirmDisabled}
          onPress={onConfirmFace}
          className="flex-[1.4] py-3.5 rounded-2xl flex-row items-center justify-center"
          style={{
            backgroundColor:
              validationState === "error" ? "#7F1D1D" : "#10B981",
            opacity:
              validationState === "validating" || validationState === "error"
                ? 0.6
                : 1,
          }}
        >
          {isSubmitting || validationState === "validating" ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Ionicons
                name={
                  validationState === "error"
                    ? "close-circle"
                    : "checkmark-circle"
                }
                size={18}
                color={COLORS.onPrimary}
                style={{ marginRight: 6 }}
              />
              <Text className="text-white font-hanken-bold text-sm tracking-wide">
                {validationState === "error"
                  ? "INVALID"
                  : "CONFIRM & USE"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="pb-10 px-6 pt-3 items-center gap-2">
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={isCapturing || isSubmitting}
        onPress={onCaptureFace}
        className="w-full bg-white py-4 rounded-2xl flex-row items-center justify-center"
      >
        {isCapturing ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <>
            <Ionicons
              name="camera"
              size={20}
              color={COLORS.primary}
              style={{ marginRight: 8 }}
            />
            <Text className="text-slate-900 font-hanken-bold text-sm tracking-wide">
              CAPTURE FACE
            </Text>
          </>
        )}
      </TouchableOpacity>

      {mode === "register" && onSkip && (
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={isCapturing || isSubmitting}
          onPress={onSkip}
          className="py-2.5 items-center justify-center"
        >
          <Text className="text-slate-400 font-geist text-xs underline">
            Skip this step, I'll set it up later
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
