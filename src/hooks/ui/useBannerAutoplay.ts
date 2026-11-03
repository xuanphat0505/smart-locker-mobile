import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { useFocusEffect } from "expo-router";

const DEFAULT_INTERVAL_MS = 5000;

// Hook tự chuyển slide của banner: dừng khi người dùng đang vuốt, khi màn hình mất focus hoặc khi bật giảm chuyển động
export function useBannerAutoplay<T>(
  count: number,
  pageWidth: number,
  intervalMs: number = DEFAULT_INTERVAL_MS,
) {
  const listRef = useRef<FlatList<T>>(null);
  const indexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Đọc cài đặt giảm chuyển động của hệ thống để tắt tự chạy khi người dùng không muốn hiệu ứng
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => subscription.remove();
  }, []);

  // Dừng bộ đếm thời gian đang chạy
  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Chạy lại bộ đếm: mỗi chu kỳ cuộn sang slide kế tiếp và quay về slide đầu sau slide cuối
  const start = useCallback(() => {
    stop();
    if (reduceMotion || count < 2 || pageWidth === 0) return;

    timerRef.current = setInterval(() => {
      if (isDraggingRef.current) return;
      const next = (indexRef.current + 1) % count;
      indexRef.current = next;
      listRef.current?.scrollToIndex({ index: next, animated: true });
    }, intervalMs);
  }, [stop, reduceMotion, count, pageWidth, intervalMs]);

  // Chỉ chạy khi tab đang được xem, rời tab thì dừng
  useFocusEffect(
    useCallback(() => {
      start();
      return stop;
    }, [start, stop]),
  );

  // Người dùng chạm vào để vuốt thì dừng tự chạy
  const handleScrollBeginDrag = useCallback(() => {
    isDraggingRef.current = true;
    stop();
  }, [stop]);

  // Người dùng nhả tay thì cho phép chạy lại, bộ đếm bắt đầu tính từ lúc này
  const handleScrollEndDrag = useCallback(() => {
    isDraggingRef.current = false;
    start();
  }, [start]);

  // Ghi nhớ slide đang hiển thị sau khi cuộn xong để lần tự chạy tiếp theo đi đúng slide kế tiếp
  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pageWidth > 0) {
        indexRef.current = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
      }
      start();
    },
    [pageWidth, start],
  );

  return {
    listRef,
    handlers: {
      onScrollBeginDrag: handleScrollBeginDrag,
      onScrollEndDrag: handleScrollEndDrag,
      onMomentumScrollEnd: handleMomentumScrollEnd,
    },
  };
}
