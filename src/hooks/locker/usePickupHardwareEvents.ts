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
  setStationCheck: Dispatch<SetStateAction<AccessRowStatus>>;
  setAuthCheck: Dispatch<SetStateAction<AccessRowStatus>>;
  setActuatorCheck: Dispatch<SetStateAction<AccessRowStatus>>;
}

// Chỉ các sự kiện cảm biến thật của ngăn tủ mới được dùng để đổi trạng thái, bỏ qua nhịp tim và các bản tin chung
const SENSOR_EVENTS = new Set([
  "DOOR_UNLOCKED",
  "DOOR_OPENED",
  "DOOR_CLOSED",
  "ITEM_DETECTED",
  "ITEM_REMOVED",
]);

// Giữ nguyên trạng thái đã đạt, chỉ nâng bước đang chờ lên trạng thái kế tiếp
const advanceUnlessPassed =
  (next: AccessRowStatus) =>
  (prev: AccessRowStatus): AccessRowStatus =>
    prev === "passed" ? "passed" : next;

// Lắng nghe cảm biến tủ qua socket và cập nhật ba bước: nhả chốt, lấy hàng và đóng cửa
export function usePickupHardwareEvents({
  stationCode,
  lockerCode,
  step,
  hasPendingFee,
  setStationCheck,
  setAuthCheck,
  setActuatorCheck,
}: UsePickupHardwareEventsOptions) {
  // Tiếp nhận tín hiệu cảm biến của ngăn tủ qua socket. Bước 1 xác nhận chốt đã nhả (relay phát DOOR_UNLOCKED hoặc cửa bật mở),
  // bước 2 xác nhận hàng đã lấy ra (cảm biến IR báo trống), bước 3 xác nhận cửa đã đóng khi ngăn trống (Reed switch).
  // Cho phép cả lúc đang xác thực vì ESP32 có thể phản hồi nhả chốt trước khi API trả kết quả về app
  const handleHardwareEvent = useCallback(
    (data: HardwareStatusPayload) => {
      const event = (data.event || "").toUpperCase();
      const hasItem = Boolean(data.hasItem);

      if (step !== "unlocked" && step !== "verifying") return;
      if (hasPendingFee || !SENSOR_EVENTS.has(event)) return;

      const isReleaseConfirmed = event !== "ITEM_DETECTED";
      const isItemTaken =
        event === "ITEM_REMOVED" ||
        ((event === "DOOR_OPENED" || event === "DOOR_CLOSED") && !hasItem);
      const isDoorClosedEmpty = event === "DOOR_CLOSED" && !hasItem;

      if (isReleaseConfirmed) {
        setStationCheck("passed");
        setAuthCheck(advanceUnlessPassed("checking"));
      }

      if (event === "ITEM_DETECTED") {
        setAuthCheck("checking");
      }

      if (isItemTaken) {
        setAuthCheck("passed");
        setActuatorCheck(advanceUnlessPassed("checking"));
      }

      if (isDoorClosedEmpty) {
        setActuatorCheck("passed");

        safeNotification(Haptics.NotificationFeedbackType.Success);
      }
    },
    [step, hasPendingFee, setStationCheck, setAuthCheck, setActuatorCheck],
  );

  // Kích hoạt kết nối socket đến trạm tủ theo dõi các sự kiện đóng mở thời gian thực
  useLockerHardwareSocket({
    lockerCode: stationCode,
    boxNumber: lockerCode,
    onHardwareEvent: handleHardwareEvent,
  });
}
