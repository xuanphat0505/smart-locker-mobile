import { useEffect } from "react";
import { AppState } from "react-native";
import * as Haptics from "expo-haptics";
import { safeNotification } from "@/utils/haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { createNotificationSocket } from "@/services/socket";
import { setupNotificationReceivedListener } from "@/services/pushNotification";

// Các sự kiện socket cho biết hộp thư có thể đã có thông báo mới
const NOTIFICATION_SOCKET_EVENTS = [
  "PACKAGE_NEW",
  "RESIDENT_APPROVAL_RESULT",
  "SYSTEM_ANNOUNCEMENT",
  "PACKAGE_EXPIRING",
  "PACKAGE_OVERDUE",
] as const;

// Hook gắn một lần ở layout gốc: tải hộp thư khi đăng nhập và làm mới khi có socket, thông báo đẩy hoặc khi app quay lại
export const useNotificationSync = () => {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const userId = useAuthStore((state) => state.user.id);
  const buildingId = useAuthStore((state) => state.user.buildingId);

  useEffect(() => {
    if (!isLoggedIn || !userId) return;

    const { fetchNotifications, reset } = useNotificationStore.getState();
    fetchNotifications();

    // Tải lại từ máy chủ để có id thật và số chưa đọc chính xác, rung nhẹ khi số chưa đọc tăng
    const syncAfterEvent = async () => {
      const before = useNotificationStore.getState().unreadCount;
      await fetchNotifications();
      if (useNotificationStore.getState().unreadCount > before) {
        safeNotification(Haptics.NotificationFeedbackType.Warning);
      }
    };

    const socket = createNotificationSocket();
    socket.on("connect", () => {
      socket.emit("join_resident", { residentId: userId });
      if (buildingId) {
        socket.emit("join_building", { buildingId });
      }
    });
    NOTIFICATION_SOCKET_EVENTS.forEach((event) =>
      socket.on(event, syncAfterEvent),
    );

    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") fetchNotifications();
    });
    const pushSub = setupNotificationReceivedListener(() => {
      fetchNotifications();
    });

    return () => {
      socket.disconnect();
      appStateSub.remove();
      pushSub.remove();
      reset();
    };
  }, [isLoggedIn, userId, buildingId]);
};
