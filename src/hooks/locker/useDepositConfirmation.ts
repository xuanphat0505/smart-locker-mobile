import { useCallback, useEffect, useRef } from "react";
import { packageApi } from "@/apis/packageApi";
import { DepositStatusResponse } from "@/types";

const POLL_INTERVAL_MS = 3000;

interface UseDepositConfirmationOptions {
  packageId?: string;
  depositToken?: string | null;
  onConfirmed: (status: DepositStatusResponse) => void;
  onCancelled: (status: DepositStatusResponse) => void;
}

// Hook theo dõi lượt gửi hàng: hỏi server định kỳ và trả về kết quả khi server đã xác nhận hoặc hủy bằng cảm biến
export const useDepositConfirmation = ({
  packageId,
  depositToken,
  onConfirmed,
  onCancelled,
}: UseDepositConfirmationOptions) => {
  const doneRef = useRef(false);
  const callbacksRef = useRef({ onConfirmed, onCancelled });

  useEffect(() => {
    callbacksRef.current = { onConfirmed, onCancelled };
  }, [onConfirmed, onCancelled]);

  // Gọi API lấy trạng thái một lần, chỉ phát kết quả cuối cùng đúng một lần
  const checkNow = useCallback(async () => {
    if (!packageId || !depositToken || doneRef.current) return null;
    try {
      const status = await packageApi.getDepositStatus(packageId, depositToken);
      if (doneRef.current) return status;

      if (status.status === "WAITING_FOR_PICKUP" && status.package) {
        doneRef.current = true;
        callbacksRef.current.onConfirmed(status);
      } else if (status.status === "DEPOSIT_CANCELLED") {
        doneRef.current = true;
        callbacksRef.current.onCancelled(status);
      }
      return status;
    } catch {
      // Lỗi mạng tạm thời: bỏ qua, lần hỏi kế tiếp sẽ thử lại
      return null;
    }
  }, [packageId, depositToken]);

  useEffect(() => {
    doneRef.current = false;
    if (!packageId || !depositToken) return;

    const timer = setInterval(checkNow, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [packageId, depositToken, checkNow]);

  return { checkNow };
};
