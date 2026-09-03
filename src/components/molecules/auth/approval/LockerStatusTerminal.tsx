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
  const isRejected = status === "REJECTED";

  const borderColor = isApproved
    ? "border-[#10B981]"
    : isRejected
      ? "border-[#EF4444]"
      : "border-[#FF6B00]";

  const bgColor = isApproved
    ? "bg-[#10B981]/20"
    : isRejected
      ? "bg-[#EF4444]/20"
      : "bg-[#FF6B00]/20";

  const lockColor = isApproved
    ? "#10B981"
    : isRejected
      ? "#EF4444"
      : "#FF6B00";

  const textColor = isApproved
    ? "text-[#10B981]"
    : isRejected
      ? "text-[#EF4444]"
      : "text-[#FF8533]";

  return (
    <View className="items-center mb-8">
      <Text className="text-[11px] font-geist-semibold text-[#64748B] tracking-[2px] uppercase mb-4">
        SMART LOCKER ACCESS TERMINAL
      </Text>

      {/* Khung trạm tủ 6 ngăn (2 cột x 3 hàng) */}
      <View className="w-[200px] h-[220px] bg-[#121419] border-[2px] border-[#222733] rounded-[18px] p-2 flex-row flex-wrap justify-between shadow-2xl relative">
        {/* Hàng 1 */}
        <View className="w-[48%] h-[30%] rounded-[8px] bg-[#0E1015] border border-[#1A1D24] mb-2" />
        <View className="w-[48%] h-[30%] rounded-[8px] bg-[#0E1015] border border-[#1A1D24] mb-2" />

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
                  isRejected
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

        <View className="w-[48%] h-[30%] rounded-[8px] bg-[#0E1015] border border-[#1A1D24] mb-2" />

        {/* Hàng 3 */}
        <View className="w-[48%] h-[30%] rounded-[8px] bg-[#0E1015] border border-[#1A1D24]" />
        <View className="w-[48%] h-[30%] rounded-[8px] bg-[#0E1015] border border-[#1A1D24]" />
      </View>
    </View>
  );
};
