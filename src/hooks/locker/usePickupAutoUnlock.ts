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

    hasAutoUnlockedRef.current = true;
    const timer = setTimeout(
      () => {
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
