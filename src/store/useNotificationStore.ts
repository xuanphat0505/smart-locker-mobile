import { create } from "zustand";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getMyNotificationsApi,
  getUnreadNotificationCountApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
  deleteNotificationApi,
} from "@/apis/notificationApi";
import {
  NotificationItem,
  NotificationFilterType,
} from "@/types/notification.interface";

const PAGE_LIMIT = 30;

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  isRefreshing: boolean;
  activeFilter: NotificationFilterType;
  setActiveFilter: (filter: NotificationFilterType) => void;
  fetchNotifications: () => Promise<void>;
  refresh: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  reset: () => void;
}

// Lọc danh sách thông báo theo chip đang chọn; dùng cùng useMemo ở component để không tạo mảng mới mỗi lần render
export const filterNotifications = (
  notifications: NotificationItem[],
  filter: NotificationFilterType,
): NotificationItem[] => {
  if (filter === "UNREAD") {
    return notifications.filter((item) => !item.isRead);
  }
  if (filter === "PACKAGE") {
    return notifications.filter((item) => item.category === "PACKAGE");
  }
  if (filter === "SYSTEM") {
    return notifications.filter(
      (item) => item.category === "SYSTEM" || item.category === "HARDWARE",
    );
  }
  return notifications;
};

// So sánh hai danh sách thông báo theo mã, trạng thái đã đọc và thời điểm tạo để biết dữ liệu mới có khác bản đang giữ hay không
const isSameNotificationList = (
  a: NotificationItem[],
  b: NotificationItem[],
): boolean =>
  a.length === b.length &&
  a.every(
    (item, index) =>
      item.id === b[index].id &&
      item.isRead === b[index].isRead &&
      item.createdAt === b[index].createdAt,
  );

// Kho trạng thái dùng chung cho hộp thư thông báo để chuông và bảng thông báo luôn thấy cùng một dữ liệu
export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: true,
  isRefreshing: false,
  activeFilter: "ALL",

  // Đổi bộ lọc đang chọn của bảng thông báo
  setActiveFilter: (filter) => set({ activeFilter: filter }),

  // Tải danh sách thông báo và số chưa đọc từ máy chủ, giữ dữ liệu cũ nếu mất kết nối
  fetchNotifications: async () => {
    if (!useAuthStore.getState().isLoggedIn) return;
    try {
      const [listRes, count] = await Promise.all([
        getMyNotificationsApi({ page: 1, limit: PAGE_LIMIT }),
        getUnreadNotificationCountApi(),
      ]);

      const normalizedData = (listRes.data || []).map((item) => ({
        ...item,
        id: item.id || item._id || String(Math.random()),
      }));

      // Chỉ cập nhật phần thực sự thay đổi để không render lại danh sách khi dữ liệu máy chủ giống bản đang giữ
      const current = get();
      const patch: Partial<NotificationState> = {};
      if (!isSameNotificationList(current.notifications, normalizedData)) {
        patch.notifications = normalizedData;
      }
      if (current.unreadCount !== count) patch.unreadCount = count;
      if (Object.keys(patch).length > 0) set(patch);
    } catch {
      // Giữ nguyên dữ liệu cũ nếu gặp sự cố kết nối
    } finally {
      set({ isLoading: false, isRefreshing: false });
    }
  },

  // Làm mới danh sách khi người dùng kéo xuống
  refresh: async () => {
    set({ isRefreshing: true });
    await get().fetchNotifications();
  },

  // Đánh dấu một thông báo là đã đọc, cập nhật giao diện ngay rồi mới gọi máy chủ
  markAsRead: async (id) => {
    const target = get().notifications.find((item) => item.id === id);
    if (!target || target.isRead) return;

    safeImpact(Haptics.ImpactFeedbackStyle.Light);

    set((state) => ({
      notifications: state.notifications.map((item) =>
        item.id === id
          ? { ...item, isRead: true, readAt: new Date().toISOString() }
          : item,
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));

    try {
      await markNotificationAsReadApi(id);
    } catch {
      // Không ném lỗi ra giao diện để tránh gián đoạn trải nghiệm
    }
  },

  // Đánh dấu toàn bộ thông báo là đã đọc
  markAllAsRead: async () => {
    safeNotification(Haptics.NotificationFeedbackType.Success);

    set((state) => ({
      notifications: state.notifications.map((item) => ({
        ...item,
        isRead: true,
        readAt: new Date().toISOString(),
      })),
      unreadCount: 0,
    }));

    try {
      await markAllNotificationsAsReadApi();
    } catch {
      // Không hoàn tác để giữ phản hồi mượt mà
    }
  },

  // Xóa một thông báo khỏi danh sách và trừ số chưa đọc nếu thông báo đó chưa đọc
  deleteNotification: async (id) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);

    const target = get().notifications.find((item) => item.id === id);
    set((state) => ({
      notifications: state.notifications.filter((item) => item.id !== id),
      unreadCount:
        target && !target.isRead
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
    }));

    try {
      await deleteNotificationApi(id);
    } catch {
      // Bỏ qua lỗi ngầm
    }
  },

  // Xóa toàn bộ dữ liệu khi đăng xuất hoặc đổi tài khoản để không lộ thông báo của người trước
  reset: () =>
    set({
      notifications: [],
      unreadCount: 0,
      isLoading: true,
      isRefreshing: false,
      activeFilter: "ALL",
    }),
}));
