import React from "react";
import { View, Text, Animated } from "react-native";
import { COLORS } from "@/constants/theme";
import { LockerStep } from "@/types/locker.interface";

export interface StationStatusRowProps {
  targetStation: string;
  step: LockerStep;
  isUnlocked: boolean;
  isError: boolean;
  pulseScale: Animated.Value;
}

// Dòng hiển thị mã trạm tủ thông minh và chấm trạng thái kết nối thời gian thực
export const StationStatusRow: React.FC<StationStatusRowProps> = ({
  targetStation,
  step,
  isUnlocked,
  isError,
  pulseScale,
}) => {
  return (
    <View className="flex-row items-center justify-between mb-4 px-1">
      <View>
        <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
          LOCKER STATION
        </Text>

        <Text className="text-[14px] font-hanken-bold text-slate-900 mt-0.5">
          {targetStation}
        </Text>
      </View>

      <View className="flex-row items-center bg-white px-3 py-1.5 rounded-full border border-slate-200/80">
        <View className="relative mr-1.5 w-3 h-3 items-center justify-center">
          {step === "verifying" && (
            <Animated.View
              style={{
                position: "absolute",
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: COLORS.primary,
                opacity: 0.25,
                transform: [{ scale: pulseScale }],
              }}
            />
          )}
          <View
            className={`w-2 h-2 rounded-full ${
              isUnlocked
                ? "bg-emerald-500"
                : isError
                ? "bg-rose-500"
                : "bg-primary"
            }`}
          />
        </View>

        <Text
          className={`text-[10px] font-geist-bold ${
            isUnlocked
              ? "text-emerald-600"
              : isError
              ? "text-rose-600"
              : "text-primary"
          }`}
        >
          {isUnlocked ? "OPEN" : isError ? "ERROR" : "READY"}
        </Text>
      </View>
    </View>
  );
};
