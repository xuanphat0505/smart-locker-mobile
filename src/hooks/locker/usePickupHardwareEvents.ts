import { useCallback, type Dispatch, type SetStateAction } from "react";
import * as Haptics from "expo-haptics";
import { safeNotification } from "@/utils/haptics";
import {
  useLockerHardwareSocket,
  HardwareStatusPayload,
} from "./useLockerHardwareSocket";
import { LockerStep, AccessRowStatus } from "@/types/locker.interface";

interface UsePickupHardwareEventsOptions {
  stationCode: string;
  lockerCode: string;
  step: LockerStep;
  hasPendingFee: boolean;
  setAuthCheck: Dispatch<SetStateAction<AccessRowStatus>>;
  setActuatorCheck: Dispatch<SetStateAction<AccessRowStatus>>;
}

// Lắng nghe cảm biến tủ qua socket và cập nhật hai bước kiểm tra lấy hàng và đóng cửa
export function usePickupHardwareEvents({
  stationCode,
  lockerCode,
  step,
  hasPendingFee,
  setAuthCheck,
  setActuatorCheck,
}: UsePickupHardwareEventsOptions) {
  // Tiếp nhận và xử lý tín hiệu cảm biến phần cứng tủ gửi về qua kết nối socket.
  // Lưu ý: authCheck đại diện cho bước "lấy hàng ra" (cảm biến IR), actuatorCheck cho bước "đóng cửa" (Reed switch)
  const handleHardwareEvent = useCallback(
    (data: HardwareStatusPayload) => {
      const event = (data.event || "").toUpperCase();
      const doorStatus = (data.doorStatus || "").toUpperCase();
      const hasItem = Boolean(data.hasItem);

      if (step !== "unlocked" || hasPendingFee) return;

      if (event === "ITEM_REMOVED" || (!hasItem && event !== "ITEM_DETECTED")) {
        setAuthCheck("passed");
        setActuatorCheck((prev) => (prev === "passed" ? "passed" : "checking"));
      }

      if (event === "ITEM_DETECTED" || hasItem) {
        setAuthCheck("checking");
      }

      if ((event === "DOOR_CLOSED" || doorStatus === "CLOSED") && !hasItem) {
        setAuthCheck("passed");
        setActuatorCheck("passed");

        safeNotification(Haptics.NotificationFeedbackType.Success);
      }
    },
    [step, hasPendingFee, setAuthCheck, setActuatorCheck],
  );

  // Kích hoạt kết nối socket đến trạm tủ theo dõi các sự kiện đóng mở thời gian thực
  useLockerHardwareSocket({
    lockerCode: stationCode,
    boxNumber: lockerCode,
    onHardwareEvent: handleHardwareEvent,
  });
}
