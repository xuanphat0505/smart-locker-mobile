import React, { useMemo } from "react";
import { View, Text } from "react-native";
import LottieView from "lottie-react-native";
import { ApprovalStatus } from "@/types/auth.interface";

interface LockerStatusTerminalProps {
  apartment?: string;
  status: ApprovalStatus;
  // Hồ sơ vừa được duyệt: chuyển sang animation dấu tick xanh và chạy một lần
  isApproved: boolean;
  onAnimationFinish: () => void;
}

type TerminalMode = "approved" | "pending" | "rejected";

// Khung hình có dấu X hiển thị rõ nhất, dùng để giữ hình đứng yên khi hồ sơ bị từ chối hoặc bị khóa
const REJECTED_FRAME_PROGRESS = 0.8;

// Khung hình Lottie vuông 300 đơn vị nhưng tủ chỉ chiếm vùng giữa, nên cắt bớt phần trắng thừa quanh tủ
const FRAME_SIZE = 300;
const CROP = { x: 24, y: 66, width: 252, height: 168 };
const VISIBLE_WIDTH = 280;
const SCALE = VISIBLE_WIDTH / CROP.width;
const LOTTIE_STYLE = {
  position: "absolute" as const,
  width: FRAME_SIZE * SCALE,
  height: FRAME_SIZE * SCALE,
  left: -CROP.x * SCALE,
  top: -CROP.y * SCALE,
  // Các khung hình của file Lottie có nền trắng đặc, dùng multiply để nền trắng hòa vào màu nền của màn hình
  mixBlendMode: "multiply" as const,
};
const LOTTIE_CONTAINER_STYLE = {
  width: VISIBLE_WIDTH,
  height: CROP.height * SCALE,
  overflow: "hidden" as const,
};

// Xác định chế độ hiển thị animation theo trạng thái duyệt hồ sơ
const resolveMode = (
  status: ApprovalStatus,
  isApproved: boolean,
): TerminalMode => {
  if (isApproved) return "approved";
  if (status === "REJECTED" || status === "SUSPENDED") return "rejected";
  return "pending";
};

// Animation trạm tủ Smart Locker: dấu X khi chưa duyệt, dấu tick xanh khi đã duyệt
export const LockerStatusTerminal: React.FC<LockerStatusTerminalProps> = ({
  apartment,
  status,
  isApproved,
  onAnimationFinish,
}) => {
  const mode = resolveMode(status, isApproved);

  // Chỉ nạp file animation cần dùng cho chế độ hiện tại
  const animationSource = useMemo(
    () =>
      mode === "approved"
        ? require("../../../../../assets/lotties/smart-locker-lottie.json")
        : require("../../../../../assets/lotties/smart-locker-lottie-pending.json"),
    [mode],
  );

  const textColor =
    mode === "approved"
      ? "text-emerald-700"
      : mode === "rejected"
        ? "text-red-700"
        : "text-primary";

  return (
    <View className="items-center mb-8">
      <Text className="text-[11px] font-geist-semibold text-slate-400 tracking-[2px] uppercase mb-4">
        SMART LOCKER ACCESS TERMINAL
      </Text>

      {/* key theo chế độ để animation được tạo lại khi chuyển trạng thái */}
      <View style={LOTTIE_CONTAINER_STYLE}>
        <LottieView
          key={mode}
          source={animationSource}
          autoPlay={mode !== "rejected"}
          loop={mode === "pending"}
          progress={mode === "rejected" ? REJECTED_FRAME_PROGRESS : undefined}
          onAnimationFinish={(isCancelled) => {
            if (!isCancelled && mode === "approved") onAnimationFinish();
          }}
          style={LOTTIE_STYLE}
        />
      </View>

      {/* Số căn hộ luôn hiển thị đứng thẳng rõ nét */}
      <Text
        className={`text-[13px] font-geist-bold tracking-[0.5px] mt-2 ${textColor}`}
      >
        {apartment || "---"}
      </Text>
    </View>
  );
};
