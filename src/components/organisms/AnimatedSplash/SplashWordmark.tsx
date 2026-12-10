import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import {
  SPLASH_INK,
  WORDMARK_LETTER_MS,
  WORDMARK_LINE_HEIGHT,
  WORDMARK_STAGGER_MS,
  WORDMARK_START_MS,
  WORDMARK_TEXT,
} from "./splashTimeline";

const LETTERS = WORDMARK_TEXT.split("");

interface SplashLetterProps {
  letter: string;
  delay: number;
  animate: boolean;
}

interface SplashWordmarkProps {
  animate: boolean;
}

// Một chữ cái trồi lên từ dưới mép cắt của dòng chữ
const SplashLetter: React.FC<SplashLetterProps> = ({ letter, delay, animate }) => {
  const reveal = useSharedValue(0);

  useEffect(() => {
    if (!animate) return;
    reveal.value = withDelay(
      delay,
      withTiming(1, { duration: WORDMARK_LETTER_MS, easing: Easing.out(Easing.cubic) }),
    );
  }, [animate, delay, reveal]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - reveal.value) * WORDMARK_LINE_HEIGHT }],
  }));

  return <Animated.Text style={[styles.letter, style]}>{letter}</Animated.Text>;
};

// Tên thương hiệu hiện lần lượt từng chữ từ trái sang phải, dòng chữ được cắt mép để chữ như trồi từ khe tủ
export const SplashWordmark: React.FC<SplashWordmarkProps> = ({ animate }) => (
  <View style={styles.line} accessible={false}>
    {LETTERS.map((letter, index) => (
      <SplashLetter
        key={`${letter}-${index}`}
        letter={letter}
        delay={WORDMARK_START_MS + index * WORDMARK_STAGGER_MS}
        animate={animate}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    height: WORDMARK_LINE_HEIGHT,
    overflow: "hidden",
  },
  letter: {
    fontFamily: "HankenGrotesk_800ExtraBold",
    fontSize: 22,
    lineHeight: WORDMARK_LINE_HEIGHT,
    letterSpacing: 6,
    color: SPLASH_INK,
  },
});
