import { useState, useRef, useEffect, useCallback } from "react";
import { Animated, Easing } from "react-native";
import * as Haptics from "expo-haptics";

interface UseApprovalAnimationOptions {
  isInitiallyActive: boolean;
  onSequenceComplete: () => void;
}

// Hook quản lý toàn bộ chuỗi diễn hoạt xoay ổ khóa 180 độ và hiệu ứng nhịp thở đèn LED
export const useApprovalAnimation = ({
  isInitiallyActive,
  onSequenceComplete,
}: UseApprovalAnimationOptions) => {
  const [isShackleOpen, setIsShackleOpen] = useState(isInitiallyActive);

  const pulseAnim = useRef(new Animated.Value(0.6)).current;
  const lockRotateAnim = useRef(
    new Animated.Value(isInitiallyActive ? 1 : 0),
  ).current;
  const lockScaleAnim = useRef(new Animated.Value(1)).current;

  const onCompleteRef = useRef(onSequenceComplete);
  useEffect(() => {
    onCompleteRef.current = onSequenceComplete;
  }, [onSequenceComplete]);

  // Bắt đầu hiệu ứng nhịp thở đèn LED lặp vô tận khi ở trạng thái chờ duyệt
  const startPulseAnimation = useCallback(() => {
    return Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    );
  }, [pulseAnim]);

  // Kích hoạt chuỗi xoay 180 độ mở quai khóa và rung phản hồi xúc giác
  const triggerApprovalSequence = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    Animated.timing(lockRotateAnim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setIsShackleOpen(true);

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      Animated.sequence([
        Animated.spring(lockScaleAnim, {
          toValue: 1.22,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(lockScaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onCompleteRef.current();
      });
    });
  }, [lockRotateAnim, lockScaleAnim]);

  return {
    isShackleOpen,
    pulseAnim,
    lockRotateAnim,
    lockScaleAnim,
    startPulseAnimation,
    triggerApprovalSequence,
  };
};
