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
  doorStatus: "OPEN" | "CLOSED";
  hasItem: boolean;
  timestamp?: number;
}

interface UseLockerHardwareSocketOptions {
  lockerCode?: string;
  boxNumber?: number | string;
  onHardwareEvent?: (payload: HardwareStatusPayload) => void;
  enabled?: boolean;
}

// Hook tùy chỉnh lắng nghe tín hiệu cảm biến phần cứng tủ đồ IoT từ máy chủ qua WebSocket thời gian thực
export const useLockerHardwareSocket = ({
  lockerCode,
  boxNumber,
  onHardwareEvent,
  enabled = true,
}: UseLockerHardwareSocketOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const callbackRef = useRef(onHardwareEvent);

  useEffect(() => {
    callbackRef.current = onHardwareEvent;
  }, [onHardwareEvent]);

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
      socket.emit("join_locker", { lockerCode: cleanLockerCode });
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
        const targetBoxNum =
          typeof boxNumber === "string"
            ? parseInt(boxNumber, 10)
            : boxNumber;

        // Cho phép nhận sự kiện nếu cùng số ngăn tủ hoặc là sự kiện chung của trạm
        const matchesBox =
          !targetBoxNum ||
          data.boxNumber === targetBoxNum ||
          data.boxNumber === 0;

        if (matchesBox) {
          callbackRef.current?.(data);
        }
      }
    });

    return () => {
      socket.emit("leave_locker", { lockerCode: cleanLockerCode });
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [enabled, lockerCode, boxNumber]);

  return {
    isConnected,
    socket: socketRef.current,
  };
};
