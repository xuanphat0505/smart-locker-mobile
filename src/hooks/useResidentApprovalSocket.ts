import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { createNotificationSocket } from "@/services/socket";

interface ApprovalResultPayload {
  status: "ACTIVE" | "REJECTED";
  apartment?: string;
  reason?: string;
}

interface UseResidentApprovalSocketOptions {
  residentId?: string;
  onApproved: () => void;
  onRejected: (reason?: string) => void;
}

// Hook tùy chỉnh lắng nghe sự kiện phê duyệt hồ sơ cư dân qua WebSocket thời gian thực
export const useResidentApprovalSocket = ({
  residentId,
  onApproved,
  onRejected,
}: UseResidentApprovalSocketOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Lưu trữ callback mới nhất vào ref để tránh gọi lại useEffect khi callback thay đổi
  const onApprovedRef = useRef(onApproved);
  const onRejectedRef = useRef(onRejected);

  useEffect(() => {
    onApprovedRef.current = onApproved;
    onRejectedRef.current = onRejected;
  }, [onApproved, onRejected]);

  useEffect(() => {
    if (!residentId) return;

    const socket = createNotificationSocket();
    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      // Gửi sự kiện yêu cầu gia nhập phòng socket riêng của cư dân
      socket.emit("join_resident", { residentId });
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Lắng nghe sự kiện kết quả phê duyệt hồ sơ từ Ban Quản Lý
    socket.on("RESIDENT_APPROVAL_RESULT", (data: ApprovalResultPayload) => {
      const isActive = data.status === "ACTIVE";
      if (isActive) {
        onApprovedRef.current();
      } else if (data.status === "REJECTED") {
        onRejectedRef.current(data.reason);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [residentId]);

  return {
    isConnected,
    socket: socketRef.current,
  };
};
