import { useState, useRef, useEffect, useCallback } from "react";
import { paymentApi } from "@/apis/paymentApi";
import { FeeInfoResponse } from "@/types";
import { useRefreshOnForeground } from "@/hooks/ui/useRefreshOnForeground";
import { usePaymentCheckout } from "./usePaymentCheckout";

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
