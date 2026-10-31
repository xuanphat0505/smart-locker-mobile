import React from "react";
import { View } from "react-native";
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";

const DOT_SIZE = 6;
const ACTIVE_DOT_WIDTH = 18;

interface BannerDotProps {
  index: number;
  scrollX: SharedValue<number>;
  pageWidth: number;
}

// Một chấm trang: dài ra và sáng lên khi slide tương ứng đang ở giữa, co lại khi lướt đi
const BannerDot: React.FC<BannerDotProps> = ({ index, scrollX, pageWidth }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];
    return {
      width: interpolate(scrollX.value, input, [DOT_SIZE, ACTIVE_DOT_WIDTH, DOT_SIZE], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, input, [0.4, 1, 0.4], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View
      className="bg-white"
      style={[{ height: DOT_SIZE, borderRadius: DOT_SIZE / 2 }, animatedStyle]}
    />
  );
};

interface BannerPaginationProps {
  count: number;
  scrollX: SharedValue<number>;
  pageWidth: number;
}

// Hàng chấm trang nằm đáy banner, chạy theo vị trí cuộn thật nên không bị trễ so với ngón tay
export const BannerPagination: React.FC<BannerPaginationProps> = ({
  count,
  scrollX,
  pageWidth,
}) => (
  <View
    pointerEvents="none"
    accessible={false}
    className="absolute bottom-3 left-0 right-0 flex-row items-center justify-center"
    style={{ gap: 5 }}
  >
    {Array.from({ length: count }).map((_, index) => (
      <BannerDot key={index} index={index} scrollX={scrollX} pageWidth={pageWidth} />
    ))}
  </View>
);
