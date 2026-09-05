import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { NotificationItem, NotificationListResponse } from '@/types/notification.interface';

// Lấy danh sách thông báo của người dùng kèm phân trang và bộ lọc
export const getMyNotificationsApi = async (params?: {
  page?: number;
  limit?: number;
  category?: string;
  isRead?: boolean;
}): Promise<NotificationListResponse> => {
  const response = await apiClient.get<NotificationListResponse>(
    ENDPOINTS.NOTIFICATIONS.LIST,
    { params },
  );
  return response.data;
};

// Đếm số lượng thông báo chưa đọc phục vụ hiển thị chấm đỏ trên biểu tượng chuông
export const getUnreadNotificationCountApi = async (): Promise<number> => {
  const response = await apiClient.get<{ unreadCount: number }>(
    ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT,
  );
  return response.data.unreadCount;
};

// Đánh dấu một thông báo cụ thể là đã đọc
export const markNotificationAsReadApi = async (
  id: string,
): Promise<NotificationItem> => {
  const response = await apiClient.patch<NotificationItem>(
    ENDPOINTS.NOTIFICATIONS.MARK_READ(id),
  );
  return response.data;
};

// Đánh dấu toàn bộ thông báo của người dùng là đã đọc
export const markAllNotificationsAsReadApi = async (): Promise<{ modifiedCount: number }> => {
  const response = await apiClient.patch<{ modifiedCount: number }>(
    ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ,
  );
  return response.data;
};

// Xóa một thông báo khỏi hộp thư cá nhân
export const deleteNotificationApi = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await apiClient.delete<{ message: string }>(
    ENDPOINTS.NOTIFICATIONS.DELETE(id),
  );
  return response.data;
};

// Đối tượng API tập trung cho toàn bộ các thao tác thông báo
export const notificationApi = {
  getMyNotifications: getMyNotificationsApi,
  getUnreadCount: getUnreadNotificationCountApi,
  markAsRead: markNotificationAsReadApi,
  markAllAsRead: markAllNotificationsAsReadApi,
  deleteNotification: deleteNotificationApi,
};
