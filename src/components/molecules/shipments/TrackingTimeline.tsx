import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/constants/theme";
import { ShipmentItem } from "@/store/useLockerStore";
import { isShipmentReturned, wasExpiredBeforeReturn } from "@/utils/shipmentStatus";

export interface TrackingStep {
  id: string;
  title: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  isCompleted: boolean;
  isActive?: boolean;
}

interface TrackingTimelineProps {
  steps?: TrackingStep[];
  className?: string;
}

// Định dạng mốc thời gian bưu kiện sang chuỗi hiển thị dễ đọc
const formatTrackingDate = (isoString?: string): string => {
  if (!isoString) return "—";
  const date = new Date(isoString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

// Sinh danh sách các mốc thời gian hành trình bưu kiện 
export const generateTrackingSteps = (shipment: ShipmentItem): TrackingStep[] => {
  const steps: TrackingStep[] = [];
  const isOverdue =
    shipment.status === "OVERDUE" ||
    shipment.status === "overdue" ||
    (shipment.expiredAt != null && new Date(shipment.expiredAt) < new Date());
  const isPickedUp = shipment.status === "PICKED_UP";
  const isReturned = isShipmentReturned(shipment);

  // Mốc 1: Đơn vị vận chuyển phát hàng đi
  steps.push({
    id: "dispatched",
    title: `Dispatched by ${shipment.carrier}`,
    time: formatTrackingDate(shipment.createdAt || shipment.droppedOffAt),
    icon: "car-outline",
    isCompleted: true,
  });

  // Mốc 2: Kiện hàng đã được đưa vào ngăn tủ thông minh
  steps.push({
    id: "stored",
    title: `Delivered to Locker #${shipment.lockerCode}`,
    time: formatTrackingDate(shipment.droppedOffAt || shipment.createdAt),
    icon: "file-tray-full-outline",
    isCompleted: true,
    isActive: !isPickedUp && !isOverdue && !isReturned,
  });

  // Mốc 3: Trạng thái hiện tại hoặc kết quả nhận hàng của cư dân
  if (isPickedUp) {
    steps.push({
      id: "picked_up",
      title: "Parcel picked up",
      time: formatTrackingDate(shipment.pickedUpAt),
      icon: "checkmark-circle-outline",
      isCompleted: true,
      isActive: true,
    });
  } else if (isReturned) {
    // Kiện bị thu hồi: chỉ hiện mốc hết hạn khi nó thật sự xảy ra trước lúc thu hồi, rồi đến mốc thu hồi
    if (wasExpiredBeforeReturn(shipment)) {
      steps.push({
        id: "deadline",
        title: "Storage expired",
        time: formatTrackingDate(shipment.expiredAt),
        icon: "alert-circle-outline",
        isCompleted: true,
        // isWarning: true,
      });
    }
    steps.push({
      id: "returned",
      title: "Returned to storage",
      time: formatTrackingDate(shipment.returnedAt),
      icon: "arrow-undo-outline",
      isCompleted: true,
      isActive: true,
    });
  } else if (isOverdue) {
    steps.push({
      id: "deadline",
      title: "Storage expired",
      time: formatTrackingDate(shipment.expiredAt),
      icon: "alert-circle-outline",
      isCompleted: true,
    });
  } else {
    steps.push({
      id: "deadline",
      title: "Pick up deadline",
      time: formatTrackingDate(shipment.expiredAt),
      icon: "time-outline",
      isCompleted: false,
    });
  }

  return steps;
};

// Bảng dòng thời gian hành trình bưu kiện chuẩn phong cách Citibox với icon trực quan và chỉ báo điểm sáng
export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  steps,
  className = "",
}) => {
  const displaySteps = steps || [];

  return (
    <View
      className={`bg-white rounded-[26px] p-4 border border-slate-100 ${className}`}
      style={SHADOW.card}
    >
      {displaySteps.map((step, index) => {
        const isLast = index === displaySteps.length - 1;

        return (
          <View key={step.id} className="flex-row items-start relative">
            {/* Cột chỉ báo bên trái với đường nối và chấm tròn xanh */}
            <View className="items-center mr-3.5" style={{ width: 24 }}>
              {/* Điểm xanh phát sáng nếu là bước đang active hoặc cảnh báo màu đỏ */}
              {step.isActive ? (
                <View className="w-3.5 h-3.5 rounded-full bg-primary items-center justify-center my-1.5">
                  <View className="w-1.5 h-1.5 rounded-full bg-white" />
                </View>
              ) : (
                <View className="w-2.5 h-2.5 rounded-full bg-slate-200 my-2" />
              )}

              {/* Đường kẻ đứt quãng kết nối các mốc */}
              {!isLast && (
                <View
                  className="w-[1.5px] bg-slate-200 flex-1 my-0.5"
                  style={{ minHeight: 38 }}
                />
              )}
            </View>

            {/* Nội dung mốc thời gian */}
            <View className="flex-1 flex-row items-center pb-5">
              <View className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 items-center justify-center mr-3">
                <Ionicons
                  name={step.icon}
                  size={18}
                  color={
                    step.isActive
                        ? COLORS.primary
                        : "#475569"
                  }
                />
              </View>

              <View className="flex-1">
                <Text
                  className={`text-[14px] font-hanken-bold leading-5 ${
                     "text-slate-900"
                  }`}
                >
                  {step.title}
                </Text>
                <Text className="text-[12px] font-geist text-slate-400 mt-0.5">
                  {step.time}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};
