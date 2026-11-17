import { useState, useEffect } from "react";
import { useLockerStore } from "@/store/useLockerStore";

export type StationConnectionStatus =
  | "idle"
  | "checking"
  | "online"
  | "offline"
  | "maintenance";

// Đổi chuỗi trạng thái trạm lưu trong hồ sơ sang trạng thái kết nối; giá trị lạ hoặc thiếu trả về idle
export const toStationConnectionStatus = (
  raw?: string,
): StationConnectionStatus => {
  if (raw === "ONLINE") return "online";
  if (raw === "OFFLINE") return "offline";
  if (raw === "MAINTENANCE") return "maintenance";
  return "idle";
};

// Kiểm tra trạm tủ có đang trực tuyến không bằng cách hỏi máy chủ, vì máy chủ nắm heartbeat và trạng thái MQTT của ESP32
export function useStationHealth(stationCode: string): StationConnectionStatus {
  const checkStationHealth = useLockerStore((state) => state.checkStationHealth);
  const [status, setStatus] = useState<StationConnectionStatus>("idle");

  // Gọi kiểm tra mỗi khi đổi mã trạm và bỏ qua kết quả của lần gọi đã bị thay thế hoặc màn hình đã đóng
  useEffect(() => {
    if (!stationCode) {
      setStatus("idle");
      return;
    }

    let isCancelled = false;
    setStatus("checking");

    checkStationHealth(stationCode).then((health) => {
      if (isCancelled) return;
      if (health.status === "MAINTENANCE") setStatus("maintenance");
      else setStatus(health.isOnline ? "online" : "offline");
    });

    return () => {
      isCancelled = true;
    };
  }, [stationCode, checkStationHealth]);

  return status;
}
