import { useCallback } from "react";
import { paymentApi } from "@/apis/paymentApi";
import { usePaymentCheckout } from "./usePaymentCheckout";

// Thanh toán đăng ký hoặc gia hạn gói tháng Parcelyn Pass
export function useSubscriptionPayment(buildingId?: string) {
  const { isOpeningCheckout, startCheckout } = usePaymentCheckout();

  const subscribe = useCallback(
    () =>
      startCheckout(() => paymentApi.createSubscriptionIntent({ buildingId })),
    [buildingId, startCheckout],
  );

  return { isSubscribing: isOpeningCheckout, subscribe };
}
