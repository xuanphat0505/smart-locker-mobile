import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { LOGO_SLANT, LogoMarkHandle } from "@/components/atoms/LogoMarkVector";
import {
  HANDLE_PULL_MS,
  HANDLE_PULL_STAGGER_MS,
  HANDLE_PULL_START_MS,
  HANDLE_PULL_X,
  HANDLE_SNAP_AT_MS,
  HANDLE_SNAP_MS,
  LOGO_SIZE,
} from "./splashTimeline";

interface SplashHandleProps {
  index: number;
  animate: boolean;
}

// Tay nắm trượt ra dọc theo cạnh nghiêng của ngăn kéo, các ngăn lệch nhau một nhịp, rồi cùng sập về vị trí cũ
export const SplashHandle: React.FC<SplashHandleProps> = ({ index, animate }) => {
  const pull = useSharedValue(0);

  useEffect(() => {
    if (!animate) return;
    const pullAt = HANDLE_PULL_START_MS + index * HANDLE_PULL_STAGGER_MS;
    pull.value = withDelay(
      pullAt,
      withSequence(
        withTiming(1, { duration: HANDLE_PULL_MS, easing: Easing.out(Easing.cubic) }),
        withDelay(
          HANDLE_SNAP_AT_MS - pullAt - HANDLE_PULL_MS,
          withTiming(0, { duration: HANDLE_SNAP_MS, easing: Easing.in(Easing.cubic) }),
        ),
      ),
    );
  }, [animate, index, pull]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: pull.value * HANDLE_PULL_X },
      { translateY: pull.value * HANDLE_PULL_X * LOGO_SLANT },
    ],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <LogoMarkHandle size={LOGO_SIZE} index={index} />
    </Animated.View>
  );
};
