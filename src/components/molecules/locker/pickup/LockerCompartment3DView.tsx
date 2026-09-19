import React from "react";
import { View, Text, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";
import { AccessRowStatus } from "@/types/locker.interface";
import { LockerSlot } from "../LockerSlot";

export interface LockerCompartment3DViewProps {
  lockerCode: string;
  isUnlocked: boolean;
  isError: boolean;
  authCheck: AccessRowStatus;
  doorOpacity: Animated.AnimatedInterpolation<number | string>;
  doorTranslateX: Animated.AnimatedInterpolation<number | string>;
  doorRotate: Animated.AnimatedInterpolation<string>;
}

// Khối mô phỏng trực quan trạm tủ và ngăn tủ mục tiêu với phối cảnh mở cửa ba chiều 3D
export const LockerCompartment3DView: React.FC<LockerCompartment3DViewProps> = ({
  lockerCode,
  isUnlocked,
  isError,
  authCheck,
  doorOpacity,
  doorTranslateX,
  doorRotate,
}) => {
  return (
    <View
      className="bg-white rounded-[26px] border border-slate-100 p-4 mb-6"
      style={SHADOW.card}
    >
      {/* Thông tin đơn vị vận chuyển */}
      <View className="flex-row items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100">
        <View>
          <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
            CARRIER
          </Text>
          <Text className="text-[14px] font-hanken-bold text-slate-900 mt-0.5">
            Shopee Express
          </Text>
        </View>

        <View className="px-3 py-1 rounded-full bg-blue-50 border border-blue-100">
          <Text className="text-[11px] font-geist-bold text-primary">
            Locker #{lockerCode}
          </Text>
        </View>
      </View>

      {/* Sơ đồ trực quan */}
      <View className="flex-row">
        {/* Sơ đồ 2D trạm tủ */}
        <View className="flex-1">
          <View className="flex-row">
            <View className="flex-1 mr-1.5">
              <LockerSlot code="11" active={lockerCode === "11"} />
              <LockerSlot code="13" active={lockerCode === "13"} className="mt-1.5" />
              <LockerSlot code="15" active={lockerCode === "15"} className="mt-1.5" />
            </View>

            <View className="flex-1 ml-1.5">
              <LockerSlot code="12" active={lockerCode === "12"} />
              <LockerSlot code="14" active={lockerCode === "14"} className="mt-1.5" />
              <LockerSlot code="16" active={lockerCode === "16"} className="mt-1.5" />
            </View>
          </View>
        </View>

        {/* Khoang mục tiêu mô phỏng 3D */}
        <View className="w-[104px] ml-3">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text className="text-[9px] font-geist-bold text-slate-400 tracking-[1px]">
              TARGET
            </Text>
            <Text className="text-[9px] font-geist-bold text-primary">
              #{lockerCode}
            </Text>
          </View>

          <View className="flex-1 min-h-[160px] rounded-2xl bg-slate-900 border border-slate-700/60 p-2 items-center justify-center relative overflow-hidden">
            {/* Khoang bên trong chứa gói hàng */}
            <View className="items-center justify-center">
              <View
                className={`w-14 h-12 rounded-xl border items-center justify-center ${
                  authCheck === "passed"
                    ? "bg-emerald-500/15 border-emerald-400/40 border-dashed"
                    : isUnlocked
                    ? "bg-blue-500/20 border-blue-400/50"
                    : "bg-slate-800 border-slate-700"
                }`}
              >
                <Ionicons
                  name={authCheck === "passed" ? "checkmark-circle" : "cube-outline"}
                  size={22}
                  color={authCheck === "passed" ? COLORS.success : isUnlocked ? "#60A5FA" : "#94A3B8"}
                />
                <Text
                  className={`text-[7px] font-geist-bold mt-0.5 ${
                    authCheck === "passed" ? "text-emerald-400" : "text-slate-300"
                  }`}
                >
                  {authCheck === "passed" ? "RETRIEVED" : "PARCEL"}
                </Text>
              </View>
              <Text className="text-[10px] font-geist-bold text-slate-400 mt-2">
                Locker #{lockerCode}
              </Text>
            </View>

            {/* Cánh cửa tủ xoay theo phối cảnh 3D */}
            <Animated.View
              style={{
                position: "absolute",
                top: 6,
                left: 6,
                right: 6,
                bottom: 6,
                opacity: doorOpacity,
                transform: [
                  { perspective: 500 },
                  { translateX: doorTranslateX },
                  { rotateY: doorRotate },
                ],
              }}
            >
              <View
                className={`w-full h-full rounded-xl border items-center justify-center ${
                  isUnlocked
                    ? "bg-white border-2 border-primary"
                    : "bg-slate-100 border border-slate-300"
                }`}
              >
                <View
                  className={`px-2 py-0.5 rounded-full ${
                    isUnlocked
                      ? "bg-emerald-50"
                      : isError
                      ? "bg-rose-50"
                      : "bg-blue-50"
                  }`}
                >
                  <Text
                    className={`text-[8px] font-geist-bold tracking-[0.5px] ${
                      isUnlocked
                        ? "text-emerald-600"
                        : isError
                        ? "text-rose-600"
                        : "text-primary"
                    }`}
                  >
                    {isUnlocked ? "OPEN" : isError ? "FAILED" : "LOCKED"}
                  </Text>
                </View>

                <Text className="text-[12px] font-hanken-extrabold text-slate-900 mt-1.5">
                  #{lockerCode}
                </Text>
              </View>
            </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
};
