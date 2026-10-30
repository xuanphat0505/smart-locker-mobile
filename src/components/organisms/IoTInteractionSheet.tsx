import React from "react";
import { View, Text, ViewStyle, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HardwareStepNode } from "../molecules";
import { GlowButton } from "../atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

interface IoTInteractionSheetProps {
  lockerCode: string;
  currentStep: 1 | 2 | 3 | 4;
  isDoorOpen: boolean;
  isPackageDetected: boolean;
  isSocketConnected?: boolean;
  isDevMode?: boolean;
  onSimulateNextStep?: () => void;
  onFinish?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Cấu hình nội dung chỉ dẫn người dùng theo từng bước cảm biến phần cứng
const STEP_GUIDANCE: Record<
  number,
  {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    bgColor: string;
    borderColor: string;
    title: string;
    description: string;
    badgeText: string;
  }
> = {
  1: {
    icon: "flash-outline",
    iconColor: COLORS.primary,
    bgColor: "bg-slate-100/60",
    borderColor: "border-slate-300",
    title: "Solenoid Unlocked",
    description: "12V relay triggered. Compartment latch has been released.",
    badgeText: "UNLOCKED",
  },
  2: {
    icon: "lock-open-outline",
    iconColor: COLORS.primary,
    bgColor: "bg-slate-100/70",
    borderColor: "border-primary/30",
    title: "Open Locker Door",
    description: "Latch is unlocked. Pull door open to access compartment.",
    badgeText: "PULL DOOR",
  },
  3: {
    icon: "cube-outline",
    iconColor: "#D97706",
    bgColor: "bg-amber-50/70",
    borderColor: "border-amber-200",
    title: "Place Package Inside",
    description: "Door is open. Place the parcel neatly inside the locker.",
    badgeText: "INSERT ITEM",
  },
  4: {
    icon: "lock-closed-outline",
    iconColor: COLORS.success,
    bgColor: "bg-emerald-50/70",
    borderColor: "border-emerald-200",
    title: "Close Door to Lock",
    description: "Package detected. Push door firmly until it locks securely.",
    badgeText: "CLOSE DOOR",
  },
};

// Bảng theo dõi tương tác phần cứng IoT và trạng thái cảm biến thời gian thực
export const IoTInteractionSheet: React.FC<IoTInteractionSheetProps> = ({
  lockerCode,
  currentStep,
  isDoorOpen,
  isPackageDetected,
  isSocketConnected = false,
  isDevMode = false,
  onSimulateNextStep,
  onFinish,
  className = "",
  style,
}) => {
  const isFinished = currentStep === 4 && !isDoorOpen && isPackageDetected;
  const guidance = STEP_GUIDANCE[currentStep] || STEP_GUIDANCE[1];

  return (
    <View className={`w-full ${className}`} style={style}>
      {/* Khung mô phỏng trực quan trạng thái tủ đồ IoT */}
      <View
        className="bg-surface rounded-xl p-5 border border-outline items-center mb-5"
        style={isDoorOpen ? SHADOW.tactile : undefined}
      >
        <View className="w-full items-center py-2.5">
          <View
            className={`w-[220px] h-[140px] rounded-lg p-3 border-2 ${
              isDoorOpen
                ? "border-slate-500 bg-[#1C1F28]"
                : "border-outline bg-surface-elevated"
            }`}
          >
            <View className="flex-row justify-between items-center mb-2">
              <Text
                className={`text-[18px] font-hanken-extrabold ${
                  isDoorOpen ? "text-white" : "text-on-surface"
                }`}
              >
                {lockerCode}
              </Text>
              <Ionicons
                name={isDoorOpen ? "lock-open" : "lock-closed"}
                size={16}
                color={isDoorOpen ? "#E2E8F0" : COLORS.onSurfaceSubtle}
              />
            </View>

            {/* Khoang bên trong tủ */}
            <View
              className={`flex-1 rounded-md justify-center items-center border border-outline-variant ${
                isDoorOpen ? "border-slate-600 bg-[#14161E]" : "bg-slate-50"
              }`}
            >
              {isPackageDetected ? (
                <View className="items-center">
                  <Ionicons name="cube" size={32} color={isDoorOpen ? "#E2E8F0" : COLORS.primary} />
                  <Text className={`text-[11px] font-geist-semibold mt-1 ${isDoorOpen ? "text-slate-200" : "text-primary"}`}>
                    Package detected
                  </Text>
                </View>
              ) : isDoorOpen ? (
                <View className="items-center">
                  <Ionicons
                    name="arrow-down-circle-outline"
                    size={28}
                    color={COLORS.onSurfaceSubtle}
                  />
                  <Text className="text-[11px] font-hanken text-[#94A3B8] mt-1">
                    Please place package inside
                  </Text>
                </View>
              ) : (
                <Text className="text-[12px] font-hanken text-on-surface-subtle">
                  Door locked
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Trạng thái kết nối cảm biến phần cứng thời gian thực */}
        <View className="flex-row justify-between w-full bg-surface-elevated rounded-md px-3 py-2 mt-2.5 border border-outline">
          <View className="flex-row items-center">
            <View
              className={`w-2 h-2 rounded-full mr-1.5 ${
                isSocketConnected ? "bg-success" : "bg-warning"
              }`}
            />
            <Text className="text-[11px] font-geist text-on-surface-variant ml-1">
              {isSocketConnected ? "Sensor: Online" : "Reconnecting..."}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="hardware-chip-outline"
              size={14}
              color={COLORS.primary}
            />
            <Text className="text-[11px] font-geist text-on-surface-variant ml-1">
              ESP32: Box #{lockerCode}
            </Text>
          </View>
        </View>
      </View>

      {/* Dòng tiến trình 4 bước tương tác phần cứng */}
      <View className="bg-surface rounded-xl p-4 border border-outline mb-5">
        <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
          Hardware Interaction Progress
        </Text>
        <HardwareStepNode
          currentStep={currentStep}
          isAllCompleted={isFinished}
        />
      </View>

      {/* Khối hướng dẫn hành động thời gian thực hoặc nút hoàn tất */}
      <View className="mb-6">
        {isFinished ? (
          <GlowButton
            title="COMPLETE & CONFIRM"
            onPress={onFinish || (() => {})}
            variant="primary"
            size="lg"
            rightIcon={
              <Ionicons name="checkmark-done" size={20} color={COLORS.onPrimary} />
            }
          />
        ) : (
          <View
            className={`rounded-xl p-4 border ${guidance.bgColor} ${guidance.borderColor}`}
          >
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-8 h-8 rounded-full bg-white justify-center items-center mr-2.5 border border-outline">
                  <Ionicons
                    name={guidance.icon}
                    size={18}
                    color={guidance.iconColor}
                  />
                </View>
                <Text className="text-[14px] font-hanken-bold text-on-surface flex-1">
                  {guidance.title}
                </Text>
              </View>
              <View className="bg-white/90 px-2.5 py-0.5 rounded-full border border-outline">
                <Text className="text-[10px] font-geist-bold text-on-surface-variant">
                  {guidance.badgeText}
                </Text>
              </View>
            </View>
            <Text className="text-[13px] font-hanken text-on-surface-variant leading-[19px]">
              {guidance.description}
            </Text>
          </View>
        )}

        {/* Khung điều khiển kiểm thử dự phòng chỉ hiển thị khi kích hoạt Test Mode */}
        {isDevMode && onSimulateNextStep && !isFinished && (
          <View className="mt-3.5 p-3.5 bg-amber-50 rounded-xl border border-amber-200">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[11px] font-geist-semibold text-amber-800">
                TEST MODE (PROJECT DEMO)
              </Text>
              <Text className="text-[11px] font-geist text-amber-700">
                Step {currentStep}/4
              </Text>
            </View>
            <TouchableOpacity
              onPress={onSimulateNextStep}
              className="bg-amber-500 py-2.5 px-4 rounded-lg flex-row items-center justify-center active:opacity-80"
            >
              <Ionicons name="play-forward" size={16} color={COLORS.onPrimary} />
              <Text className="text-white font-geist-semibold text-[13px] ml-1.5">
                Simulate next sensor step
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};
