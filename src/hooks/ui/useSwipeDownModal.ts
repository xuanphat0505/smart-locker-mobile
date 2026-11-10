import { useRef, useEffect, useCallback } from "react";
import {
  Animated,
  PanResponder,
  Dimensions,
  GestureResponderHandlers,
} from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface UseSwipeDownModalOptions {
  visible: boolean;
  onClose: () => void;
  threshold?: number;
  velocityThreshold?: number;
  duration?: number;
}

interface UseSwipeDownModalReturn {
  translateY: Animated.Value;
  backdropOpacity: Animated.AnimatedInterpolation<number>;
  handleDismiss: () => void;
  panHandlers: GestureResponderHandlers;
  SCREEN_HEIGHT: number;
}

// Quản lý hoạt ảnh trượt mượt mà và cử chỉ vuốt kéo xuống để đóng các hộp thoại bottom sheet
export function useSwipeDownModal({
  visible,
  onClose,
  threshold = 80,
  velocityThreshold = 0.5,
  duration = 220,
}: UseSwipeDownModalOptions): UseSwipeDownModalReturn {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const isDismissingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  // Đồng bộ tham chiếu callback đóng mới nhất để ngăn chặn lỗi stale closure
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Thực hiện hoạt ảnh trượt hộp thoại xuống đáy màn hình và kích hoạt hàm đóng
  const handleDismiss = useCallback(() => {
    if (isDismissingRef.current) return;
    isDismissingRef.current = true;
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration,
      useNativeDriver: true,
    }).start(() => {
      onCloseRef.current();
    });
  }, [duration, translateY]);

  // Thiết lập PanResponder để lắng nghe cử chỉ vuốt kéo xuống trên thanh điều hướng
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,
      onPanResponderGrant: () => {
        translateY.stopAnimation();
      },
      onPanResponderMove: (_, gestureState) => {
        if (isDismissingRef.current) return;
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (isDismissingRef.current) return;
        if (gestureState.dy > threshold || gestureState.vy > velocityThreshold) {
          isDismissingRef.current = true;
          safeImpact(Haptics.ImpactFeedbackStyle.Light);
          Animated.timing(translateY, {
            toValue: SCREEN_HEIGHT,
            duration,
            useNativeDriver: true,
          }).start(() => {
            onCloseRef.current();
          });
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            bounciness: 4,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        if (isDismissingRef.current) return;
        Animated.spring(translateY, {
          toValue: 0,
          bounciness: 4,
          useNativeDriver: true,
        }).start();
      },
    }),
  ).current;

  // Kích hoạt hiệu ứng trượt từ đáy màn hình lên khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      isDismissingRef.current = false;
      translateY.setValue(SCREEN_HEIGHT);
      // Ngưỡng dừng lớn hơn mặc định để spring kết thúc ngay khi mắt đã thấy đứng yên, tránh đuôi dao động dài bị hoạt ảnh đóng ngắt giữa chừng
      Animated.spring(translateY, {
        toValue: 0,
        bounciness: 3,
        restDisplacementThreshold: 0.5,
        restSpeedThreshold: 0.5,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, translateY]);

  // Tạo hiệu ứng mờ dần của nền đen tỷ lệ thuận với khoảng cách kéo
  const backdropOpacity = translateY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.6],
    outputRange: [0.6, 0],
    extrapolate: "clamp",
  });

  return {
    translateY,
    backdropOpacity,
    handleDismiss,
    panHandlers: panResponder.panHandlers,
    SCREEN_HEIGHT,
  };
}
