import { useState, useRef, useEffect, useCallback } from "react";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";

interface UseApprovalAnimationOptions {
  isInitiallyActive: boolean;
  onSequenceComplete: () => void;
}

// Animation duyệt dài khoảng 4 giây, đặt mốc dự phòng lâu hơn để không bị kẹt khi animation không báo kết thúc
const FALLBACK_COMPLETE_MS = 6000;

// Hook điều khiển animation duyệt hồ sơ: bật animation khi được duyệt, rung phản hồi và báo khi animation chạy xong
export const useApprovalAnimation = ({
  isInitiallyActive,
  onSequenceComplete,
}: UseApprovalAnimationOptions) => {
  const [isApproved, setIsApproved] = useState(isInitiallyActive);

  const onCompleteRef = useRef(onSequenceComplete);
  useEffect(() => {
    onCompleteRef.current = onSequenceComplete;
  }, [onSequenceComplete]);

  // Cờ đảm bảo callback hoàn tất chỉ chạy một lần dù animation hay mốc dự phòng kích hoạt trước
  const hasCompletedRef = useRef(false);

  // Bật animation duyệt thành công kèm rung phản hồi xúc giác
  const triggerApprovalSequence = useCallback(() => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);
    setIsApproved(true);
  }, []);

  // Rung báo thành công khi animation kết thúc rồi gọi callback hoàn tất
  const handleAnimationFinish = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    safeNotification(Haptics.NotificationFeedbackType.Success);
    onCompleteRef.current();
  }, []);

  // Mốc dự phòng: nếu animation không phát hoặc không báo kết thúc thì vẫn hoàn tất luồng duyệt
  useEffect(() => {
    if (!isApproved) return;
    const timer = setTimeout(handleAnimationFinish, FALLBACK_COMPLETE_MS);
    return () => clearTimeout(timer);
  }, [isApproved, handleAnimationFinish]);

  return {
    isApproved,
    triggerApprovalSequence,
    handleAnimationFinish,
  };
};
