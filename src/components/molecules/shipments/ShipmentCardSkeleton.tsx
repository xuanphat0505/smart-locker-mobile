import React, { useEffect, useRef } from "react";
import { View, Animated, Easing, ViewStyle } from "react-native";
import { SHADOW } from "@/constants/theme";

interface ShipmentCardSkeletonProps {
  variant?: "card" | "ledger";
  className?: string;
  style?: ViewStyle;
}

// Khung xương cho thẻ bưu phẩm
export const ShipmentCardSkeleton: React.FC<ShipmentCardSkeletonProps> = ({
  variant = "card",
  className = "",
  style,
}) => {
  const pulseAnim = useRef(new Animated.Value(0.35)).current;
  const isLedger = variant === "ledger";

  // Khởi tạo vòng lặp hiệu ứng  độ mờ
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    pulseAnimation.start();
    return () => pulseAnimation.stop();
  }, [pulseAnim]);

  return (
    <View
      className={
        isLedger
          ? `py-3.5 border-b border-outline-variant/60 ${className}`
          : `rounded-2xl p-3.5 mb-3 bg-surface-elevated border border-outline ${className}`
      }
      style={isLedger ? style : [SHADOW.card, style]}
    >
      <Animated.View style={{ opacity: pulseAnim }}>
        {/* Khối chính: Hộp biểu tượng, dòng tiêu đề và khối số ngăn */}
        <View className="flex-row items-center justify-between mb-2.5">
          <View className="flex-row items-center flex-1 mr-2">
            {/* Hộp biểu tượng giữ chỗ */}
            <View className="w-9 h-9 rounded-xl bg-surface border border-outline mr-3" />

            {/* Các thanh văn bản tiêu đề và mã vận đơn */}
            <View className="flex-1">
              <View className="h-3.5 w-3/4 rounded-md bg-outline/80 mb-2" />
              <View className="h-2.5 w-1/2 rounded-md bg-outline/50 mb-2" />
              <View className="h-2 w-1/3 rounded-md bg-outline/40" />
            </View>
          </View>

          {/* Khối ô số ngăn tủ giữ chỗ */}
          <View className="px-2.5 py-1.5 items-center justify-center min-w-[64px]">
            <View className="h-2 w-8 rounded bg-outline/40 mb-1.5" />
            <View className="h-4 w-10 rounded bg-outline/80 mb-1.5" />
            <View className="h-2.5 w-12 rounded bg-outline/50" />
          </View>
        </View>

        {/* Đường phân cách mảnh */}
        <View className="h-[1px] bg-outline/60 my-1 mb-2" />

        {/* Hàng chân thẻ: Vị trí và thời gian giữ chỗ */}
        <View className="flex-row justify-between items-center">
          <View className="h-2.5 w-2/5 rounded bg-outline/50" />
          <View className="h-2.5 w-1/4 rounded bg-outline/50" />
        </View>
      </Animated.View>
    </View>
  );
};
