import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { createNotificationSocket } from "@/services/socket";

export interface HardwareStatusPayload {
  lockerCode: string;
  boxNumber: number;
  event:
    | "DOOR_UNLOCKED"
    | "DOOR_OPENED"
    | "DOOR_CLOSED"
    | "ITEM_DETECTED"
    | "ITEM_REMOVED"
    | string;
  // Chỉ có ở bản tin của một ngăn; bản tin cấp trạm (boxNumber 0) không mang hai trường này
  doorStatus?: "OPEN" | "CLOSED";
  hasItem?: boolean;
  boxes?: { boxNumber: number; doorStatus: "OPEN" | "CLOSED"; hasItem: boolean }[];
  timestamp?: number;
}

// Kết quả lượt gửi hàng do server phát sau khi đối chiếu cảm biến
export interface DepositResultPayload {
  lockerCode: string;
  packageId: string;
  boxNumber: number;
  status: "CONFIRMED" | "CANCELLED";
  reason?: string;
}

interface UseLockerHardwareSocketOptions {
  lockerCode?: string;
  boxNumber?: number | string;
  onHardwareEvent?: (payload: HardwareStatusPayload) => void;
  onDepositResult?: (payload: DepositResultPayload) => void;
  enabled?: boolean;
  // Tài xế không có tài khoản dùng mã lượt gửi để server cho phép theo dõi trạm
  packageId?: string;
  depositToken?: string | null;
}

// Hook tùy chỉnh lắng nghe tín hiệu cảm biến phần cứng tủ đồ IoT từ máy chủ qua WebSocket thời gian thực
export const useLockerHardwareSocket = ({
  lockerCode,
  boxNumber,
  onHardwareEvent,
  onDepositResult,
  enabled = true,
  packageId,
  depositToken,
}: UseLockerHardwareSocketOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const callbackRef = useRef(onHardwareEvent);
  const depositCallbackRef = useRef(onDepositResult);
  // Giữ số ngăn trong ref để khi số ngăn được xác định muộn (sau khi mở tủ) không phải ngắt và kết nối lại socket
  const boxNumberRef = useRef(boxNumber);

  useEffect(() => {
    callbackRef.current = onHardwareEvent;
    depositCallbackRef.current = onDepositResult;
    boxNumberRef.current = boxNumber;
  }, [onHardwareEvent, onDepositResult, boxNumber]);

  useEffect(() => {
    if (!enabled || !lockerCode) {
      return;
    }

    const cleanLockerCode = lockerCode.trim().toUpperCase();
    const socket = createNotificationSocket();
    socketRef.current = socket;

    // Khi kết nối thành công, tự động tham gia phòng riêng của trạm tủ
    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join_locker", {
        lockerCode: cleanLockerCode,
        packageId,
        depositToken,
      });
    });

    // Server từ chối vào phòng trạm (thiếu quyền hoặc lượt gửi đã kết thúc)
    socket.on("join_denied", () => {
      console.warn("[Socket] Không có quyền theo dõi trạm", cleanLockerCode);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Lắng nghe bản tin trạng thái phần cứng được đẩy từ Broker MQTT qua NestJS
    socket.on("HARDWARE_STATUS", (data: HardwareStatusPayload) => {
      if (!data) return;

      const matchesLocker =
        !data.lockerCode ||
        data.lockerCode.trim().toUpperCase() === cleanLockerCode;

      if (matchesLocker) {
        const currentBox = boxNumberRef.current;
        const targetBoxNum =
          typeof currentBox === "string"
            ? parseInt(currentBox, 10)
            : currentBox;

        // Nhận sự kiện chung của trạm, còn sự kiện cấp ngăn chỉ nhận khi đã biết đúng số ngăn để không lẫn với ngăn khác
        const hasTargetBox = Number.isInteger(targetBoxNum) && targetBoxNum! > 0;
        const matchesBox =
          data.boxNumber === 0 ||
          (hasTargetBox && data.boxNumber === targetBoxNum);

        if (matchesBox) {
          callbackRef.current?.(data);
        }
      }
    });

    // Lắng nghe kết quả xác nhận hoặc hủy lượt gửi hàng từ server
    const handleDepositResult = (data: DepositResultPayload) => {
      if (data) depositCallbackRef.current?.(data);
    };
    socket.on("DEPOSIT_CONFIRMED", handleDepositResult);
    socket.on("DEPOSIT_CANCELLED", handleDepositResult);

    return () => {
      socket.emit("leave_locker", { lockerCode: cleanLockerCode });
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [enabled, lockerCode, packageId, depositToken]);

  return {
    isConnected,
    socket: socketRef.current,
  };
};
