import { useEffect, type MutableRefObject } from "react";
import { LockerStep } from "@/types/locker.interface";

interface UsePickupAutoUnlockOptions {
  enabled: boolean;
  isNearby: boolean;
  hasQrProof: boolean;
  hasPendingFee: boolean;
  loadingFee: boolean;
  step: LockerStep;
  hasAutoUnlockedRef: MutableRefObject<boolean>;
  isPaymentPendingRef: MutableRefObject<boolean>;
  onAutoUnlock: () => void;
}

// Tự động kiểm tra trạm và xác thực mở khóa ngay khi người dùng ở trong cự ly gần
export function usePickupAutoUnlock({
  enabled,
  isNearby,
  hasQrProof,
  hasPendingFee,
  loadingFee,
  step,
  hasAutoUnlockedRef,
  isPaymentPendingRef,
  onAutoUnlock,
}: UsePickupAutoUnlockOptions) {
  useEffect(() => {
    if (
      !enabled ||
      !isNearby ||
      hasPendingFee ||
      loadingFee ||
      hasAutoUnlockedRef.current ||
      isPaymentPendingRef.current ||
      step === "unlocked" ||
      step === "error"
    ) {
      return;
    }

    // Chỉ đặt cờ khi timer thực sự chạy để cleanup không làm mất lần tự mở khóa
    const timer = setTimeout(
      () => {
        hasAutoUnlockedRef.current = true;
        onAutoUnlock();
      },
      hasQrProof ? 800 : 500,
    );

    return () => clearTimeout(timer);
  }, [
    enabled,
    isNearby,
    hasQrProof,
    hasPendingFee,
    loadingFee,
    step,
    hasAutoUnlockedRef,
    isPaymentPendingRef,
    onAutoUnlock,
  ]);
}
