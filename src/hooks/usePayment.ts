import { useState, useRef, useEffect, useCallback } from "react";
import { Alert, AppState, Linking } from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";

import { paymentApi } from "@/apis/paymentApi";
import { useAuthStore } from "@/store/useAuthStore";
import { DEFAULT_PRICING } from "@/constants/pricing";
import {
  FeeInfoResponse,
  PricingSnapshot,
  ResidentPricingResponse,
} from "@/types";

interface CheckoutIntent {
  paymentUrl?: string;
}

const lightHaptic = () => {
  safeImpact(Haptics.ImpactFeedbackStyle.Light);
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

// Thời gian giữ biểu phí trong bộ nhớ để nhiều màn hình dùng chung mà không gọi lại server
const PRICING_CACHE_TTL_MS = 5 * 60 * 1000;

let pricingCache: {
  buildingId: string;
  data: ResidentPricingResponse;
  fetchedAt: number;
} | null = null;
let pricingRequest: Promise<ResidentPricingResponse> | null = null;

// Đọc biểu phí còn hạn trong bộ nhớ của đúng tòa nhà đang đăng nhập
function readPricingCache(buildingId?: string) {
  if (
    pricingCache &&
    pricingCache.buildingId === buildingId &&
    Date.now() - pricingCache.fetchedAt < PRICING_CACHE_TTL_MS
  ) {
    return pricingCache.data;
  }
  return null;
}

// Tải biểu phí từ server, gộp các lần gọi đồng thời thành một request và lưu vào bộ nhớ
function loadPricing(buildingId: string) {
  if (!pricingRequest) {
    pricingRequest = paymentApi
      .getPricingPolicy()
      .then((data) => {
        pricingCache = { buildingId, data, fetchedAt: Date.now() };
        return data;
      })
      .finally(() => {
        pricingRequest = null;
      });
  }
  return pricingRequest;
}

// Biểu phí lưu kho của tòa nhà (mốc T1/T2/T3 và phí từng chặng); trả giá trị mặc định khi chưa tải được
export function usePricingPolicy(): PricingSnapshot & {
  isFallback: boolean;
  loading: boolean;
} {
  const user = useAuthStore((state) => state.user);
  const buildingId = user?.role === "RESIDENT" ? user.buildingId : undefined;

  const [data, setData] = useState<ResidentPricingResponse | null>(() =>
    readPricingCache(buildingId),
  );
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(buildingId) && !readPricingCache(buildingId),
  );

  useEffect(() => {
    if (!buildingId) return;

    const cached = readPricingCache(buildingId);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    loadPricing(buildingId)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        // Lỗi mạng không chặn giao diện: dùng biểu phí mặc định, server vẫn là nơi tính phí thực tế
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [buildingId]);

  return {
    policy: data?.policy ?? DEFAULT_PRICING.policy,
    tiers: data?.tiers ?? DEFAULT_PRICING.tiers,
    isFallback: !data,
    loading,
  };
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
