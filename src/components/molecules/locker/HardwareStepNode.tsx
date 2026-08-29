import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";

interface StepData {
  step: number;
  title: string;
  subtitle: string;
  sensorInfo?: string;
}

interface HardwareStepNodeProps {
  currentStep: number;
  steps?: StepData[];
  className?: string;
}

const DEFAULT_STEPS: StepData[] = [
  {
    step: 1,
    title: "Kích hoạt mở khóa Solenoid",
    subtitle: "Đang gửi lệnh MQTT mở chốt điện từ 12V...",
    sensorInfo: "Relay đóng nguồn 12V",
  },
  {
    step: 2,
    title: "Cửa ngăn tủ đã bật mở",
    subtitle: "Vui lòng đặt gói hàng ngay ngắn vào trong ngăn.",
    sensorInfo: "Reed Switch: Cửa Đang Mở",
  },
  {
    step: 3,
    title: "Cảm biến phát hiện gói hàng",
    subtitle: "Hệ thống đã nhận diện bưu phẩm bên trong ngăn.",
    sensorInfo: "Cảm biến hồng ngoại IR: Có hàng",
  },
  {
    step: 4,
    title: "Đóng cửa và khóa an toàn",
    subtitle: "Vui lòng ấn nhẹ để chốt khóa tự động đóng lại.",
    sensorInfo: "Reed Switch: Cửa Đã Khóa Kín",
  },
];

// Cụm hiển thị 4 bước tương tác phần cứng IoT trực quan với đèn trạng thái phát sáng
export const HardwareStepNode: React.FC<HardwareStepNodeProps> = ({
  currentStep,
  steps = DEFAULT_STEPS,
  className = "",
}) => {
  return (
    <View className={`py-2 ${className}`}>
      {steps.map((item, index) => {
        const isCompleted = currentStep > item.step;
        const isActive = currentStep === item.step;
        const isLast = index === steps.length - 1;

        // Trạng thái vòng tròn node
        const nodeClasses = isCompleted
          ? "bg-success"
          : isActive
            ? "bg-primary border-2 border-[#FFA05C]"
            : "bg-surface-elevated border-[1.5px] border-outline";

        return (
          <View key={item.step} className="flex-row mb-2">
            {/* Cột hiển thị Node đèn và đường nối */}
            <View className="items-center w-9 mr-3">
              <View
                className={`w-8 h-8 rounded-full justify-center items-center ${nodeClasses}`}
                style={isActive ? SHADOW.glowOrange : undefined}
              >
                {isCompleted ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : (
                  <Text
                    className={`text-[13px] font-geist-semibold ${
                      isActive ? "text-white" : "text-on-surface-subtle"
                    }`}
                  >
                    {item.step}
                  </Text>
                )}
              </View>

              {!isLast && (
                <View
                  className={`w-0.5 flex-1 min-h-[40px] my-1 ${
                    isCompleted ? "bg-success" : "bg-outline"
                  }`}
                />
              )}
            </View>

            {/* Cột hiển thị tiêu đề và mô tả trạng thái cảm biến */}
            <View className="flex-1 pb-4">
              <View className="flex-row items-center justify-between mb-1">
                <Text
                  className={`text-[15px] font-hanken-bold flex-1 ${
                    isActive || isCompleted
                      ? "text-white"
                      : "text-on-surface-variant"
                  }`}
                >
                  {item.title}
                </Text>
                {isActive && (
                  <View className="flex-row items-center bg-primary/15 px-2 py-0.5 rounded-full">
                    <View className="w-1.5 h-1.5 rounded-full bg-primary mr-1" />
                    <Text className="text-[9px] font-geist-semibold text-primary tracking-[0.5px]">
                      ĐANG XỬ LÝ
                    </Text>
                  </View>
                )}
              </View>

              <Text className="text-[13px] font-hanken text-on-surface-variant leading-[18px] mb-1.5">
                {item.subtitle}
              </Text>

              {item.sensorInfo && (isActive || isCompleted) && (
                <View
                  className={`flex-row items-center self-start px-2 py-1 rounded-sm border ${
                    isCompleted
                      ? "bg-success/10 border-success/20"
                      : "bg-primary/10 border-primary/20"
                  }`}
                >
                  <Ionicons
                    name="hardware-chip-outline"
                    size={12}
                    color={isCompleted ? COLORS.success : COLORS.primary}
                    className="mr-1"
                  />
                  <Text
                    className={`text-[11px] font-geist ml-1 ${
                      isCompleted ? "text-success" : "text-primary"
                    }`}
                  >
                    {item.sensorInfo}
                  </Text>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
};
