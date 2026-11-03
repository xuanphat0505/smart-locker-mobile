import { useRef, useEffect, useCallback } from "react";
import { Animated, Easing } from "react-native";
import { LockerStep } from "@/types/locker.interface";

// Gom toàn bộ hoạt ảnh của màn nhận hàng: hàng kiểm tra, chấm xung nhịp, cánh cửa mở và nút hoàn tất
export function usePickupAnimations(step: LockerStep) {
  const doorProgress = useRef(new Animated.Value(0)).current;
  const statusSlide = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(1)).current;
  const ctaTranslate = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  const row1Opacity = useRef(new Animated.Value(0)).current;
  const row1Translate = useRef(new Animated.Value(8)).current;
  const row2Opacity = useRef(new Animated.Value(0)).current;
  const row2Translate = useRef(new Animated.Value(8)).current;
  const row3Opacity = useRef(new Animated.Value(0)).current;
  const row3Translate = useRef(new Animated.Value(8)).current;

  const pulseScale = useRef(new Animated.Value(1)).current;

  // Khởi tạo hoạt ảnh trượt xuất hiện lần lượt cho ba bước kiểm tra phần cứng
  useEffect(() => {
    const staggerRow = (
      opacity: Animated.Value,
      translate: Animated.Value,
      delay: number,
    ) =>
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translate, {
          toValue: 0,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]);

    Animated.parallel([
      staggerRow(row1Opacity, row1Translate, 120),
      staggerRow(row2Opacity, row2Translate, 230),
      staggerRow(row3Opacity, row3Translate, 340),
    ]).start();
  }, [
    row1Opacity,
    row1Translate,
    row2Opacity,
    row2Translate,
    row3Opacity,
    row3Translate,
  ]);

  // Điều khiển hoạt ảnh xung nhịp cho chấm trạng thái kết nối khi đang trong giai đoạn xác thực
  useEffect(() => {
    if (step !== "verifying") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.6,
          duration: 800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 600,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [step, pulseScale]);

  // Đưa cánh cửa, khung trạng thái và nút hoàn tất về vị trí ban đầu trước mỗi lần xác thực mở tủ
  const resetUnlockAnimation = useCallback(() => {
    doorProgress.setValue(0);
    statusOpacity.setValue(1);
    statusSlide.setValue(0);
    ctaOpacity.setValue(0);
    ctaTranslate.setValue(24);
  }, [doorProgress, statusOpacity, statusSlide, ctaOpacity, ctaTranslate]);

  // Chạy hoạt ảnh chuyển sang trạng thái đã mở khóa và mở cánh cửa ba chiều; onSwapStatus chạy khi khung trạng thái cũ đã ẩn
  const playUnlockedAnimation = useCallback(
    (onSwapStatus: () => void) => {
      Animated.parallel([
        Animated.timing(statusOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(statusSlide, {
          toValue: -8,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onSwapStatus();

        statusSlide.setValue(10);
        Animated.parallel([
          Animated.timing(statusOpacity, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(statusSlide, {
            toValue: 0,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();

        Animated.timing(doorProgress, {
          toValue: 1,
          duration: 700,
          delay: 80,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();

        Animated.parallel([
          Animated.timing(ctaOpacity, {
            toValue: 1,
            duration: 320,
            delay: 400,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(ctaTranslate, {
            toValue: 0,
            duration: 320,
            delay: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
      });
    },
    [doorProgress, statusOpacity, statusSlide, ctaOpacity, ctaTranslate],
  );

  const doorRotate = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-58deg"],
  });

  const doorTranslateX = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });

  const doorOpacity = doorProgress.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [1, 0.95, 0.75],
  });

  return {
    doorProgress,
    doorRotate,
    doorTranslateX,
    doorOpacity,
    statusSlide,
    statusOpacity,
    ctaTranslate,
    ctaOpacity,
    row1Opacity,
    row1Translate,
    row2Opacity,
    row2Translate,
    row3Opacity,
    row3Translate,
    pulseScale,
    resetUnlockAnimation,
    playUnlockedAnimation,
  };
}
