import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import {
  PROGRESS_FINISH_MS,
  PROGRESS_HOLD_AT,
  PROGRESS_MS,
  PROGRESS_START_MS,
  PROGRESS_WIDTH,
  SPLASH_INK,
  SPLASH_TRACK,
} from "./splashTimeline";

interface SplashProgressProps {
  animate: boolean;
  isComplete: boolean;
}

// Vạch tiến trình mảnh dưới tên thương hiệu, chạy tới gần cuối rồi dừng chờ cho tới khi ứng dụng sẵn sàng thật
export const SplashProgress: React.FC<SplashProgressProps> = ({ animate, isComplete }) => {
  const progress = useSharedValue(0);

  // Chạy phần đầu theo thời gian cố định để người dùng thấy ứng dụng đang tải
  useEffect(() => {
    if (!animate) return;
    progress.value = withDelay(
      PROGRESS_START_MS,
      withTiming(PROGRESS_HOLD_AT, { duration: PROGRESS_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [animate, progress]);

  // Khi ứng dụng đã sẵn sàng thì chạy nốt phần còn lại
  useEffect(() => {
    if (!animate || !isComplete) return;
    progress.value = withTiming(1, { duration: PROGRESS_FINISH_MS, easing: Easing.out(Easing.quad) });
  }, [animate, isComplete, progress]);

  const trackStyle = useAnimatedStyle(() => ({
    opacity: progress.value > 0 ? 1 : 0,
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: progress.value * PROGRESS_WIDTH,
  }));

  return (
    <Animated.View style={[styles.track, trackStyle]}>
      <Animated.View style={[styles.fill, fillStyle]} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: PROGRESS_WIDTH,
    height: 2,
    borderRadius: 1,
    backgroundColor: SPLASH_TRACK,
    overflow: "hidden",
  },
  fill: {
    height: 2,
    backgroundColor: SPLASH_INK,
  },
});
