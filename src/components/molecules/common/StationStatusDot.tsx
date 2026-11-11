import React from "react";
import { View } from "react-native";
import type { StationConnectionStatus } from "@/hooks/locker/useStationHealth";

interface StationStatusDotProps {
  status: StationConnectionStatus;
  className?: string;
}

// Màu chấm cho từng trạng thái kết nối của trạm tủ, là nguồn màu duy nhất dùng chung cho huy hiệu và thẻ hồ sơ
const DOT_COLOR: Record<StationConnectionStatus, string> = {
  idle: "bg-slate-400",
  checking: "bg-slate-400",
  online: "bg-success",
  maintenance: "bg-warning",
  offline: "bg-error",
};

// Chấm tròn nhỏ thể hiện trạng thái kết nối của trạm tủ
export const StationStatusDot: React.FC<StationStatusDotProps> = ({
  status,
  className = "",
}) => (
  <View className={`w-2 h-2 rounded-full ${DOT_COLOR[status]} ${className}`} />
);
