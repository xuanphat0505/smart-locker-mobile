import { useState, useRef, useCallback } from "react";
import { Alert, Linking } from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { getServerMessage } from "@/apis/client";

interface CheckoutIntent {
  paymentUrl?: string;
}

const lightHaptic = () => {
  safeImpact(Haptics.ImpactFeedbackStyle.Light);
};

// Lõi dùng chung: tạo phiên thanh toán SePay bằng hàm truyền vào rồi mở cổng thanh toán trên trình duyệt hệ thống
export function usePaymentCheckout() {
  const [isOpeningCheckout, setIsOpeningCheckout] = useState<boolean>(false);
  // Dùng ref để chặn bấm đúp ngay lập tức, không phụ thuộc vào lần render kế tiếp
  const inFlightRef = useRef(false);

  const openPaymentBrowser = useCallback(async (paymentUrl: string) => {
    if (!paymentUrl) return;
    lightHaptic();

    try {
      const canOpen = await Linking.canOpenURL(paymentUrl);
      if (!canOpen) {
        Alert.alert("Error", "Device cannot open browser link");
        return;
      }
      await Linking.openURL(paymentUrl);
    } catch {
      Alert.alert("Error", "Unable to open the payment page in the browser");
    }
  }, []);

  const startCheckout = useCallback(
    async (createIntent: () => Promise<CheckoutIntent | undefined>) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setIsOpeningCheckout(true);
      try {
        lightHaptic();
        const intent = await createIntent();
        if (intent?.paymentUrl) {
          await openPaymentBrowser(intent.paymentUrl);
        } else {
          Alert.alert(
            "Payment Error",
            "Could not generate payment checkout URL",
          );
        }
      } catch (err) {
        const serverMessage = getServerMessage(err);
        Alert.alert(
          "Payment Initialization Error",
          serverMessage || "Failed to initialize payment session",
        );
      } finally {
        inFlightRef.current = false;
        setIsOpeningCheckout(false);
      }
    },
    [openPaymentBrowser],
  );

  return { isOpeningCheckout, openPaymentBrowser, startCheckout };
}
