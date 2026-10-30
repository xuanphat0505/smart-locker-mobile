import React from "react";
import { View, Text, Animated, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { AccessRowStatus } from "@/types/locker.interface";

export interface AccessRowProps {
  number: string;
  label: string;
  status: AccessRowStatus;
  last?: boolean;
  animOpacity: Animated.Value;
  animTranslate: Animated.Value;
}

// Dòng hiển thị trạng thái của từng bước kiểm tra an ninh và nhả chốt tủ kèm hiệu ứng trượt mượt mà
export const AccessRow: React.FC<AccessRowProps> = ({
  number,
  label,
  status,
  last = false,
  animOpacity,
  animTranslate,
}) => {
  const passed = status === "passed";
  const failed = status === "failed";
  const checking = status === "checking";
  const blocked = status === "blocked";
  const waiting = status === "waiting";

  return (
    <Animated.View
      style={{
        opacity: animOpacity,
        transform: [{ translateY: animTranslate }],
      }}
    >
      <View
        className={`flex-row items-center px-4 py-3.5 ${
          !last ? "border-b border-slate-100" : ""
        }`}
      >
        <Text
          className={`w-7 text-[10px] font-geist-bold ${
            blocked || waiting ? "text-slate-300" : "text-slate-400"
          }`}
        >
          {number}
        </Text>

        <Text
          className={`flex-1 text-[13px] font-hanken-bold ${
            blocked
              ? "text-slate-400"
              : waiting
              ? "text-slate-400"
              : "text-slate-800"
          }`}
        >
          {label}
        </Text>

        {passed ? (
          <View className="flex-row items-center bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <Text className="text-[10px] font-geist-bold text-emerald-600 mr-1.5">
              PASS
            </Text>
            <Ionicons name="checkmark-circle" size={15} color={COLORS.success} />
          </View>
        ) : failed ? (
          <View className="flex-row items-center bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
            <Text className="text-[10px] font-geist-bold text-rose-600 mr-1.5">
              FAIL
            </Text>
            <Ionicons name="close-circle" size={15} color={COLORS.error} />
          </View>
        ) : checking ? (
          <View className="flex-row items-center bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
            <Text className="text-[10px] font-geist-bold text-primary mr-1.5">
              CHECK
            </Text>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : blocked ? (
          <View className="flex-row items-center bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
            <Text className="text-[9px] font-geist-bold text-slate-400 mr-1">
              BLOCKED
            </Text>
            <Ionicons name="remove-circle-outline" size={13} color={COLORS.onSurfaceSubtle} />
          </View>
        ) : (
          <View className="flex-row items-center bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200/80">
            <Text className="text-[9px] font-geist-bold text-slate-400 mr-1">
              WAIT
            </Text>
            <Ionicons name="ellipsis-horizontal" size={13} color={COLORS.onSurfaceSubtle} />
          </View>
        )}
      </View>
    </Animated.View>
  );
};
