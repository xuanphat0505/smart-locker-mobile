import React from "react";
import { View, Text, Animated } from "react-native";
import { SHADOW } from "@/constants/theme";
import { AccessRowStatus } from "@/types/locker.interface";
import { AccessRow } from "./AccessRow";

export interface HardwarePickupProgressProps {
  stationCheck: AccessRowStatus;
  authCheck: AccessRowStatus;
  actuatorCheck: AccessRowStatus;
  isError: boolean;
  stationLatency: number | null;
  row1Opacity: Animated.Value;
  row1Translate: Animated.Value;
  row2Opacity: Animated.Value;
  row2Translate: Animated.Value;
  row3Opacity: Animated.Value;
  row3Translate: Animated.Value;
}

// Bảng theo dõi tiến trình 3 bước xác thực an toàn phần cứng từ nhả chốt đến đóng tủ
export const HardwarePickupProgress: React.FC<HardwarePickupProgressProps> = ({
  stationCheck,
  authCheck,
  actuatorCheck,
  isError,
  stationLatency,
  row1Opacity,
  row1Translate,
  row2Opacity,
  row2Translate,
  row3Opacity,
  row3Translate,
}) => {
  return (
    <View className="mb-7">
      <View className="flex-row items-center justify-between mb-3 px-1">
        <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
          HARDWARE PICKUP PROGRESS
        </Text>

        <Text className="text-[11px] font-geist-bold text-slate-500">
          {actuatorCheck === "passed"
            ? "3 / 3 PASS"
            : authCheck === "passed"
            ? "2 / 3 PASS"
            : stationCheck === "passed"
            ? "1 / 3 PASS"
            : isError
            ? "FAILED"
            : "0 / 3"}
        </Text>
      </View>

      <View
        className="bg-white border border-slate-100 rounded-[22px] overflow-hidden"
        style={SHADOW.card}
      >
        <AccessRow
          number="01"
          label={
            stationCheck === "passed" && stationLatency !== null
              ? `Solenoid Actuator Release (${stationLatency}s)`
              : "Solenoid Actuator Release"
          }
          status={stationCheck}
          animOpacity={row1Opacity}
          animTranslate={row1Translate}
        />

        <AccessRow
          number="02"
          label="Package Retrieval"
          status={authCheck}
          animOpacity={row2Opacity}
          animTranslate={row2Translate}
        />

        <AccessRow
          number="03"
          label="Close Door & Lock Safely"
          status={actuatorCheck}
          animOpacity={row3Opacity}
          animTranslate={row3Translate}
          last
        />
      </View>
    </View>
  );
};
