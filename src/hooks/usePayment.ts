import { useState, useRef, useEffect, useCallback } from "react";
import { Alert, AppState, Linking } from "react-native";
import * as Haptics from "expo-haptics";

import { paymentApi } from "@/apis/paymentApi";
import { FeeInfoResponse } from "@/types";

interface CheckoutIntent {
  paymentUrl?: string;
}

const lightHaptic = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {}
};

// Gọi lại callback mỗi khi ứng dụng quay về foreground (ví dụ sau khi thanh toán ở ngân hàng hoặc trình duyệt)
function useRefreshOnForeground(onForeground: () => void) {
  // Giữ callback mới nhất để không phải đăng ký lại listener mỗi lần render
  const callbackRef = useRef(onForeground);
  callbackRef.current = onForeground;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        callbackRef.current();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}

// Lõi dùng chung: tạo phiên thanh toán SePay bằng hàm truyền vào rồi mở cổng thanh toán trên trình duyệt hệ thống
function usePaymentCheckout() {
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
        const serverMessage = (
          err as { response?: { data?: { message?: string } } }
        )?.response?.data?.message;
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

// Phí lưu kho và thanh toán mở tủ quá hạn của một kiện hàng; tự tải lại biểu phí khi người dùng quay về app
export function usePickupPayment(
  packageId: string | undefined,
  onFeeCleared: () => void,
) {
  const { isOpeningCheckout, openPaymentBrowser, startCheckout } =
    usePaymentCheckout();

  const [feeInfo, setFeeInfo] = useState<FeeInfoResponse | null>(null);
  // Đang chờ tải biểu phí ngay từ đầu để không tự mở khóa trước khi biết đơn có nợ phí hay không
  const [loadingFee, setLoadingFee] = useState<boolean>(Boolean(packageId));

  // Giữ callback mới nhất để loadFeeInfo không bị tạo lại mỗi lần render
  const onFeeClearedRef = useRef(onFeeCleared);
  onFeeClearedRef.current = onFeeCleared;

  const loadFeeInfo = useCallback(async () => {
    if (!packageId) return;
    setLoadingFee(true);
    try {
      const data = await paymentApi.checkFee(packageId);
      setFeeInfo(data);
      // Chỉ khi phí bằng 0 mới cho phép kích hoạt lại cờ mở tủ (hook mở tủ tự bỏ qua nếu không đang chờ thanh toán)
      if (data && data.feeDue === 0) {
        onFeeClearedRef.current();
      }
    } catch {
      // Lỗi mạng không chặn người dùng: server vẫn kiểm tra phí và trả requiresPayment khi mở tủ
    } finally {
      setLoadingFee(false);
    }
  }, [packageId]);

  useEffect(() => {
    loadFeeInfo();
  }, [loadFeeInfo]);

  useRefreshOnForeground(loadFeeInfo);

  // Khởi tạo phiên thanh toán mở tủ quá hạn; mặc định dùng đơn hàng hiện tại
  const openPaymentCheckout = useCallback(
    async (pkgId: string | undefined = packageId) => {
      if (!pkgId) return;
      await startCheckout(() =>
        paymentApi.createPaymentIntent({
          packageId: pkgId,
          paymentType: "OVERDUE_PICKUP",
        }),
      );
    },
    [packageId, startCheckout],
  );

  // Kiện hàng đang nợ phí lưu kho hoặc phí theo lượt
  const hasPendingFee = Boolean(feeInfo && feeInfo.feeDue > 0);

  return {
    feeInfo,
    loadingFee,
    hasPendingFee,
    isOpeningCheckout,
    openPaymentBrowser,
    openPaymentCheckout,
  };
}

// Thanh toán đăng ký hoặc gia hạn gói tháng Citibox Pass
export function useSubscriptionPayment(buildingId?: string) {
  const { isOpeningCheckout, startCheckout } = usePaymentCheckout();

  const subscribe = useCallback(
    () =>
      startCheckout(() => paymentApi.createSubscriptionIntent({ buildingId })),
    [buildingId, startCheckout],
  );

  return { isSubscribing: isOpeningCheckout, subscribe };
}

export { useRefreshOnForeground };
