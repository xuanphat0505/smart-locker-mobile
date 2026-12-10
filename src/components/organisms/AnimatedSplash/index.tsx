import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { LOGO_DRAWER_COUNT, LogoMarkBody } from "@/components/atoms/LogoMarkVector";
import { SplashHandle } from "./SplashHandle";
import { SplashWordmark } from "./SplashWordmark";
import { SplashProgress } from "./SplashProgress";
import {
  EXIT_MS,
  INTRO_TOTAL_MS,
  LOGO_EXIT_GROW,
  LOGO_SETTLED_OFFSET_Y,
  LOGO_SETTLED_SCALE,
  LOGO_SIZE,
  PRESS_AT_MS,
  PRESS_DEPTH,
  PRESS_IN_MS,
  PRESS_SPRING,
  PROGRESS_FINISH_MS,
  PROGRESS_OFFSET_Y,
  SETTLE_MS,
  SETTLE_START_MS,
  SPLASH_BACKGROUND,
  WORDMARK_OFFSET_Y,
} from "./splashTimeline";

const DRAWER_INDEXES = Array.from({ length: LOGO_DRAWER_COUNT }, (_, i) => i);

interface AnimatedSplashProps {
  // Ứng dụng đã tải xong phông chữ và khôi phục phiên đăng nhập
  isReady: boolean;
  // Gọi khi khung hình đầu tiên đã vẽ xong, dùng để ẩn splash gốc không bị nháy
  onShown?: () => void;
  // Gọi sau khi lớp phủ đã mờ hết để nơi gọi gỡ nó khỏi cây giao diện
  onFinish: () => void;
}

// Màn chờ nối tiếp splash gốc: tay nắm kéo ra rồi cùng sập như chốt khoá, tủ nén xuống, rồi logo thu lên nhường chỗ cho tên thương hiệu và vạch tiến trình
export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({
  isReady,
  onShown,
  onFinish,
}) => {
  const reduceMotion = useReducedMotion();
  const animate = !reduceMotion;
  const [isIntroDone, setIsIntroDone] = useState(reduceMotion);
  const press = useSharedValue(0);
  const settle = useSharedValue(0);
  const exit = useSharedValue(0);
  const shouldExit = isIntroDone && isReady;

  // Chạy phần giới thiệu một lần, khi người dùng bật giảm chuyển động thì bỏ qua để vào app ngay
  useEffect(() => {
    if (!animate) return;
    press.value = withDelay(
      PRESS_AT_MS,
      withSequence(
        withTiming(PRESS_DEPTH, { duration: PRESS_IN_MS, easing: Easing.out(Easing.quad) }),
        withSpring(0, PRESS_SPRING),
      ),
    );
    settle.value = withDelay(
      SETTLE_START_MS,
      withTiming(1, { duration: SETTLE_MS, easing: Easing.out(Easing.cubic) }),
    );
    const timer = setTimeout(() => setIsIntroDone(true), INTRO_TOTAL_MS);
    return () => clearTimeout(timer);
  }, [animate, press, settle]);

  // Khi đã đủ điều kiện thì chờ vạch tiến trình chạy nốt, rồi mờ dần và báo nơi gọi gỡ lớp phủ
  useEffect(() => {
    if (!shouldExit) return;
    const exitDelay = animate ? PROGRESS_FINISH_MS : 0;
    exit.value = withDelay(
      exitDelay,
      withTiming(1, { duration: EXIT_MS, easing: Easing.in(Easing.quad) }),
    );
    const timer = setTimeout(onFinish, exitDelay + EXIT_MS);
    return () => clearTimeout(timer);
  }, [shouldExit, animate, exit, onFinish]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: settle.value * LOGO_SETTLED_OFFSET_Y },
      {
        scale:
          (1 - press.value) * (1 + settle.value * (LOGO_SETTLED_SCALE - 1)) +
          exit.value * LOGO_EXIT_GROW,
      },
    ],
  }));

  return (
    <Animated.View
      style={[styles.container, containerStyle]}
      onLayout={onShown}
      accessible
      accessibilityLabel="PARCELYN"
    >
      <Animated.View style={[styles.logo, logoStyle]}>
        <LogoMarkBody size={LOGO_SIZE} showHandles={false} />
        {DRAWER_INDEXES.map((index) => (
          <SplashHandle key={index} index={index} animate={animate} />
        ))}
      </Animated.View>

      {animate ? (
        <>
          <View style={styles.wordmark}>
            <SplashWordmark animate={animate} />
          </View>
          <View style={styles.progress}>
            <SplashProgress animate={animate} isComplete={shouldExit} />
          </View>
        </>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: SPLASH_BACKGROUND,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  wordmark: {
    position: "absolute",
    top: "50%",
    marginTop: WORDMARK_OFFSET_Y,
  },
  progress: {
    position: "absolute",
    top: "50%",
    marginTop: PROGRESS_OFFSET_Y,
  },
});
