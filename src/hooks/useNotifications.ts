import { useState, useEffect, useCallback, useMemo } from "react";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getMyNotificationsApi,
  getUnreadNotificationCountApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
  deleteNotificationApi,
} from "@/apis/notificationApi";
import { createNotificationSocket } from "@/services/socket";
import {
  NotificationItem,
  NotificationFilterType,
} from "@/types/notification.interface";

// Hook quản lý trạng thái hộp thư thông báo, kết nối API và đồng bộ Socket thời gian thực
export const useNotifications = () => {
  const { user, isLoggedIn } = useAuthStore();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] =
    useState<NotificationFilterType>("ALL");

  // Tải danh sách thông báo và số lượng chưa đọc từ máy chủ backend
  const fetchNotifications = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const [listRes, count] = await Promise.all([
        getMyNotificationsApi({ page: 1, limit: 30 }),
        getUnreadNotificationCountApi(),
      ]);

      const normalizedData = (listRes.data || []).map((item) => ({
        ...item,
        id: item.id || item._id || String(Math.random()),
      }));

      setNotifications(normalizedData);
      setUnreadCount(count);
    } catch {
      // Giữ nguyên dữ liệu cũ nếu gặp sự cố kết nối
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isLoggedIn]);

  // Làm mới danh sách khi kéo xuống
  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchNotifications();
  }, [fetchNotifications]);

  // Đánh dấu một thông báo cụ thể là đã đọc kèm cập nhật giao diện ngay lập tức
  const markAsRead = useCallback(async (id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, isRead: true, readAt: new Date().toISOString() }
          : item,
      ),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    try {
      await markNotificationAsReadApi(id);
    } catch {
      // Không ném lỗi ra UI để tránh gián đoạn trải nghiệm
    }
  }, []);

  // Đánh dấu toàn bộ thông báo là đã đọc
  const markAllAsRead = useCallback(async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        isRead: true,
        readAt: new Date().toISOString(),
      })),
    );
    setUnreadCount(0);

    try {
      await markAllNotificationsAsReadApi();
    } catch {
      // Không rollback để giữ phản hồi người dùng mượt mà
    }
  }, []);

  // Xóa một thông báo khỏi danh sách
  const deleteNotification = useCallback(
    async (id: string) => {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}

      const target = notifications.find((item) => item.id === id);
      setNotifications((prev) => prev.filter((item) => item.id !== id));
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      try {
        await deleteNotificationApi(id);
      } catch {
        // Bỏ qua lỗi ngầm
      }
    },
    [notifications],
  );

  // Lọc danh sách theo chip đang được chọn
  const filteredNotifications = useMemo(() => {
    if (activeFilter === "UNREAD") {
      return notifications.filter((item) => !item.isRead);
    }
    if (activeFilter === "PACKAGE") {
      return notifications.filter((item) => item.category === "PACKAGE");
    }
    if (activeFilter === "SYSTEM") {
      return notifications.filter(
        (item) => item.category === "SYSTEM" || item.category === "HARDWARE",
      );
    }
    return notifications;
  }, [notifications, activeFilter]);

  // Tải dữ liệu ban đầu
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Thiết lập kết nối Socket.IO lắng nghe sự kiện thông báo thời gian thực
  useEffect(() => {
    if (!isLoggedIn || !user.id) return;

    const socket = createNotificationSocket();

    socket.on("connect", () => {
      socket.emit("join_resident", { residentId: user.id });
      if (user.buildingId) {
        socket.emit("join_building", { buildingId: user.buildingId });
      }
    });

    // Lắng nghe sự kiện bưu kiện mới đến
    socket.on("PACKAGE_ARRIVED", (payload: any) => {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch {}

      const newNotif: NotificationItem = {
        id: payload.id || payload._id || String(Date.now()),
        recipientId: user.id,
        title: payload.title || "Bưu kiện mới đã đến tủ!",
        message: payload.message || "Bạn có kiện hàng mới sẵn sàng tại tủ.",
        category: "PACKAGE",
        type: "PACKAGE_ARRIVED",
        priority: "HIGH",
        isRead: false,
        actionUrl: `/locker/pickup?box=${payload.boxNumber}&locker=${payload.boxNumber}&otp=${payload.pinCode}&stationCode=${payload.lockerCode || "LK-S101-01"}`,
        metadata: {
          boxNumber: payload.boxNumber,
          trackingNumber: payload.trackingNumber,
          pinCode: payload.pinCode,
          carrierName: payload.carrierName,
          lockerCode: payload.lockerCode,
        },
        createdAt: new Date().toISOString(),
      };

      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    // Lắng nghe sự kiện kết quả duyệt cư dân
    socket.on("RESIDENT_APPROVAL_RESULT", (payload: any) => {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      const isApproved = payload.status === "ACTIVE";
      const newNotif: NotificationItem = {
        id: String(Date.now()),
        recipientId: user.id,
        title: isApproved
          ? "Hồ sơ cư dân đã được phê duyệt!"
          : "Hồ sơ cư dân cần điều chỉnh",
        message: isApproved
          ? "Tài khoản của bạn đã được kích hoạt đầy đủ quyền sử dụng trạm tủ."
          : `Lý do: ${payload.reason || "Thông tin chưa trùng khớp"}`,
        category: "ACCOUNT",
        type: isApproved ? "RESIDENT_APPROVED" : "RESIDENT_REJECTED",
        priority: "NORMAL",
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [isLoggedIn, user.id, user.buildingId]);

  return {
    notifications,
    filteredNotifications,
    unreadCount,
    isLoading,
    isRefreshing,
    activeFilter,
    setActiveFilter,
    refresh,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
};
