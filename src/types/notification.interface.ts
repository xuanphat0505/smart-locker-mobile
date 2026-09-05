// Định nghĩa cấu trúc dữ liệu thông báo trả về từ máy chủ Backend

export type NotificationCategory = 'ACCOUNT' | 'HARDWARE' | 'PACKAGE' | 'SYSTEM';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
export type NotificationFilterType = 'ALL' | 'UNREAD' | 'PACKAGE' | 'SYSTEM';

export interface NotificationItem {
  id: string;
  _id?: string;
  recipientId: string;
  buildingId?: string;
  title: string;
  message: string;
  category: NotificationCategory;
  type: string;
  priority: NotificationPriority;
  isRead: boolean;
  readAt?: string | null;
  actionUrl?: string;
  metadata?: {
    packageId?: string;
    boxNumber?: number;
    trackingNumber?: string;
    pinCode?: string;
    carrierName?: string;
    apartment?: string;
    hoursElapsed?: number;
    lockerCode?: string;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationListResponse {
  data: NotificationItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  unreadCount: number;
}
