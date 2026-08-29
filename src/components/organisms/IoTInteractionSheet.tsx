import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HardwareStepNode } from "../molecules";
import { GlowButton } from "../atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

interface IoTInteractionSheetProps {
  lockerCode: string;
  currentStep: 1 | 2 | 3 | 4;
  isDoorOpen: boolean;
  isPackageDetected: boolean;
  onSimulateNextStep?: () => void;
  onFinish?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Bảng theo dõi tương tác phần cứng IoT và trạng thái cảm biến thời gian thực
export const IoTInteractionSheet: React.FC<IoTInteractionSheetProps> = ({
  lockerCode,
  currentStep,
  isDoorOpen,
  isPackageDetected,
  onSimulateNextStep,
  onFinish,
  className = "",
  style,
}) => {
  const isFinished = currentStep === 4;

  return (
    <View className={`w-full ${className}`} style={style}>
      {/* Khung mô phỏng trực quan trạng thái tủ đồ IoT */}
      <View
        className="bg-surface rounded-xl p-5 border border-outline items-center mb-5"
        style={isDoorOpen ? SHADOW.glowOrange : undefined}
      >
        <View className="w-full items-center py-2.5">
          <View
            className={`w-[220px] h-[140px] rounded-lg p-3 border-2 ${
              isDoorOpen
                ? "border-primary bg-[#1C1F28]"
                : "border-outline bg-surface-elevated"
            }`}
          >
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[18px] font-hanken-extrabold text-white">
                {lockerCode}
              </Text>
              <Ionicons
                name={isDoorOpen ? "lock-open" : "lock-closed"}
                size={16}
                color={isDoorOpen ? COLORS.primary : COLORS.onSurfaceSubtle}
              />
            </View>

            {/* Khoang bên trong tủ */}
            <View
              className={`flex-1 rounded-md justify-center items-center border border-outline-variant ${
                isDoorOpen ? "border-primary/30 bg-[#14161E]" : "bg-[#0F1115]"
              }`}
            >
              {isPackageDetected ? (
                <View className="items-center">
                  <Ionicons name="cube" size={32} color={COLORS.primary} />
                  <Text className="text-[11px] font-geist-semibold text-primary mt-1">
                    Đã có bưu phẩm
                  </Text>
                </View>
              ) : isDoorOpen ? (
                <View className="items-center">
                  <Ionicons
                    name="arrow-down-circle-outline"
                    size={28}
                    color="#94A3B8"
                  />
                  <Text className="text-[11px] font-hanken text-[#94A3B8] mt-1">
                    Vui lòng đặt hàng vào
                  </Text>
                </View>
              ) : (
                <Text className="text-[12px] font-hanken text-on-surface-subtle">
                  Cửa đã khóa
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Trạng thái kết nối MQTT */}
        <View className="flex-row justify-between w-full bg-surface-elevated rounded-md px-3 py-2 mt-2.5">
          <View className="flex-row items-center">
            <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
            <Text className="text-[11px] font-geist text-on-surface-variant ml-1">
              MQTT: Mosquitto TLS Online
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="hardware-chip-outline"
              size={14}
              color={COLORS.primary}
            />
            <Text className="text-[11px] font-geist text-on-surface-variant ml-1">
              ESP32: Node #{lockerCode}
            </Text>
          </View>
        </View>
      </View>

      {/* Dòng tiến trình 4 bước tương tác phần cứng */}
      <View className="bg-surface rounded-xl p-4.5 border border-outline mb-5">
        <Text className="text-[15px] font-hanken-bold text-white mb-3">
          Tiến Trình Tương Tác Phần Cứng
        </Text>
        <HardwareStepNode currentStep={currentStep} />
      </View>

      {/* Nút thao tác mô phỏng hoặc hoàn tất */}
      <View className="mb-6">
        {isFinished ? (
          <GlowButton
            title="HOÀN TẤT & XÁC NHẬN"
            onPress={onFinish || (() => {})}
            variant="primary"
            size="lg"
            rightIcon={
              <Ionicons name="checkmark-done" size={20} color="#FFFFFF" />
            }
          />
        ) : onSimulateNextStep ? (
          <GlowButton
            title={`MÔ PHỎNG BƯỚC TIẾP THEO (${currentStep}/4)`}
            onPress={onSimulateNextStep}
            variant="secondary"
            size="md"
            rightIcon={
              <Ionicons name="play-forward" size={18} color="#FFFFFF" />
            }
          />
        ) : null}
      </View>
    </View>
  );
};
