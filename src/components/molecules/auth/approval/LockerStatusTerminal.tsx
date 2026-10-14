import React from "react";
import { View, Text, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ApprovalStatus } from "@/types/auth.interface";

interface LockerStatusTerminalProps {
  apartment?: string;
  status: ApprovalStatus;
  isShackleOpen: boolean;
  pulseAnim: Animated.Value;
  lockRotateAnim: Animated.Value;
  lockScaleAnim: Animated.Value;
}

// Mô hình trạm tủ 6 ngăn đồ họa thể hiện trực quan trạng thái khóa mở của ngăn tủ cá nhân
export const LockerStatusTerminal: React.FC<LockerStatusTerminalProps> = ({
  apartment,
  status,
  isShackleOpen,
  pulseAnim,
  lockRotateAnim,
  lockScaleAnim,
}) => {
  const isApproved = isShackleOpen || status === "ACTIVE";
  const isSuspended = status === "SUSPENDED";
  // Hồ sơ bị từ chối hoặc tài khoản bị khóa dùng chung tông màu đỏ cảnh báo
  const isRejected = status === "REJECTED" || isSuspended;

  const borderColor = isApproved
    ? "border-emerald-500"
    : isRejected
      ? "border-red-500"
      : "border-primary";

  const bgColor = isApproved
    ? "bg-emerald-50"
    : isRejected
      ? "bg-red-50"
      : "bg-blue-50";

  const lockColor = isApproved
    ? "#10B981"
    : isRejected
      ? "#EF4444"
      : "#2F69FE";

  const textColor = isApproved
    ? "text-emerald-700"
    : isRejected
      ? "text-red-700"
      : "text-primary";

  return (
    <View className="items-center mb-8">
      <Text className="text-[11px] font-geist-semibold text-slate-400 tracking-[2px] uppercase mb-4">
        SMART LOCKER ACCESS TERMINAL
      </Text>

      {/* Khung trạm tủ 6 ngăn (2 cột x 3 hàng) thiết kế kim loại sáng Citibox */}
      <View className="w-[210px] h-[230px] bg-slate-100 border-2 border-slate-200 rounded-[22px] p-2.5 flex-row flex-wrap justify-between relative">
        {/* Hàng 1 */}
        <View className="w-[48%] h-[30%] rounded-[10px] bg-white border border-slate-200/80 mb-2 justify-center items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        </View>
        <View className="w-[48%] h-[30%] rounded-[10px] bg-white border border-slate-200/80 mb-2 justify-center items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        </View>

        {/* Hàng 2: Ngăn tủ của cư dân */}
        <Animated.View
          className={`w-[48%] h-[30%] rounded-[10px] justify-center items-center relative overflow-hidden ${bgColor} border-[1.5px] ${borderColor}`}
          style={{
            opacity: status === "PENDING" ? pulseAnim : 1,
          }}
        >
          <View className="w-full h-full justify-center items-center">
            {/* Ổ khóa xoay 180 độ theo trục Y rồi nảy quai mở */}
            <Animated.View
              style={{
                transform: [
                  { perspective: 600 },
                  {
                    rotateY: lockRotateAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "180deg"],
                    }),
                  },
                  { scale: lockScaleAnim },
                ],
              }}
            >
              <Ionicons
                name={
                  isSuspended
                    ? "ban"
                    : isRejected
                      ? "close-circle"
                      : isApproved
                        ? "lock-open"
                        : "lock-closed"
                }
                size={20}
                color={lockColor}
              />
            </Animated.View>

            {/* Số căn hộ luôn hiển thị đứng thẳng rõ nét */}
            <Text
              className={`text-[10px] font-geist-bold tracking-[0.5px] mt-1 ${textColor}`}
            >
              {apartment || "A-24"}
            </Text>
          </View>
        </Animated.View>

        <View className="w-[48%] h-[30%] rounded-[10px] bg-white border border-slate-200/80 mb-2 justify-center items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        </View>

        {/* Hàng 3 */}
        <View className="w-[48%] h-[30%] rounded-[10px] bg-white border border-slate-200/80 justify-center items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        </View>
        <View className="w-[48%] h-[30%] rounded-[10px] bg-white border border-slate-200/80 justify-center items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        </View>
      </View>
    </View>
  );
};
