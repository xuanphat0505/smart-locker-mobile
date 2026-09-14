import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";

export interface TrackingStep {
  id: string;
  title: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  isCompleted: boolean;
  isActive?: boolean;
}

interface TrackingTimelineProps {
  steps?: TrackingStep[];
  className?: string;
}

// Bảng dòng thời gian hành trình bưu kiện chuẩn phong cách Citibox với icon trực quan và chỉ báo điểm sáng
export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  steps,
  className = "",
}) => {
  const defaultSteps: TrackingStep[] = [
    {
      id: "pickup_deadline",
      title: "Last day to pick up",
      time: "17 June 2024",
      icon: "time-outline",
      isCompleted: false,
    },
    {
      id: "delivered",
      title: "Parcel delivered",
      time: "13 June 2024 | 16:45",
      icon: "file-tray-full-outline",
      isCompleted: true,
    },
    {
      id: "in_transit",
      title: "In transit",
      time: "12 June 2024 | 10:30",
      icon: "car-outline",
      isCompleted: true,
    },
    {
      id: "placed",
      title: "Order placed",
      time: "10 June 2024 | 09:15",
      icon: "receipt-outline",
      isCompleted: true,
      isActive: true,
    },
  ];

  const displaySteps = steps || defaultSteps;

  return (
    <View
      className={`bg-white rounded-[26px] p-4 border border-slate-100 ${className}`}
      style={SHADOW.card}
    >
      {displaySteps.map((step, index) => {
        const isLast = index === displaySteps.length - 1;

        return (
          <View key={step.id} className="flex-row items-start relative">
            {/* Cột chỉ báo bên trái với đường nối và chấm tròn xanh */}
            <View className="items-center mr-3.5" style={{ width: 24 }}>
              {/* Điểm xanh phát sáng nếu là bước đang active */}
              {step.isActive ? (
                <View className="w-3.5 h-3.5 rounded-full bg-primary items-center justify-center my-1.5">
                  <View className="w-1.5 h-1.5 rounded-full bg-white" />
                </View>
              ) : (
                <View className="w-2.5 h-2.5 rounded-full bg-slate-200 my-2" />
              )}

              {/* Đường kẻ đứt quãng kết nối các mốc */}
              {!isLast && (
                <View
                  className="w-[1.5px] bg-slate-200 flex-1 my-0.5"
                  style={{ minHeight: 38 }}
                />
              )}
            </View>

            {/* Nội dung mốc thời gian */}
            <View className="flex-1 flex-row items-center pb-5">
              <View className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 items-center justify-center mr-3">
                <Ionicons
                  name={step.icon}
                  size={18}
                  color={step.isActive ? COLORS.primary : "#475569"}
                />
              </View>

              <View className="flex-1">
                <Text className="text-[14px] font-hanken-bold text-slate-900 leading-5">
                  {step.title}
                </Text>
                <Text className="text-[12px] font-geist text-slate-400 mt-0.5">
                  {step.time}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};
