import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";
import { Locker, Box, ReceiverLookupResult } from "@/types";

// Dịch vụ API xử lý các tác vụ truy vấn trạm tủ, ngăn tủ và xác thực cư dân
export const lockerApi = {
  // Lấy danh sách toàn bộ các trạm tủ trong hệ thống
  getLockers: async (): Promise<Locker[]> => {
    const response = await apiClient.get<Locker[]>(ENDPOINTS.LOCKERS.LIST);
    return response.data;
  },

  // Lấy thông tin chi tiết một trạm tủ theo mã định danh
  getLockerByCode: async (code: string): Promise<Locker> => {
    const response = await apiClient.get<Locker>(
      ENDPOINTS.LOCKERS.DETAIL(code.trim().toUpperCase()),
    );
    return response.data;
  },

  // Kiểm tra tình trạng kết nối phần cứng thời gian thực của trạm tủ
  getLockerHealth: async (
    code: string,
  ): Promise<{
    code: string;
    name: string;
    status: 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';
    isOnline: boolean;
    lastHeartbeatAt?: string;
    latencySeconds?: number;
  }> => {
    const response = await apiClient.get(
      ENDPOINTS.LOCKERS.HEALTH(code.trim().toUpperCase()),
    );
    return response.data;
  },

  // Lấy danh sách toàn bộ các ngăn tủ con và trạng thái thời gian thực
  getLockerBoxes: async (code: string): Promise<Box[]> => {
    const response = await apiClient.get<
      Box[] | { boxes: Box[]; totalBoxes?: number; availableCount?: number }
    >(ENDPOINTS.LOCKERS.BOXES(code.trim().toUpperCase()));

    const data = response.data;
    return (data as any).boxes;
  },

  // Tra cứu xác minh cư dân hợp lệ của tòa nhà qua số điện thoại
  lookupReceiver: async (
    phone: string,
    lockerCode: string,
  ): Promise<ReceiverLookupResult> => {
    const response = await apiClient.get<ReceiverLookupResult>(
      ENDPOINTS.LOCKERS.LOOKUP_RECEIVER,
      {
        params: {
          phone: phone.trim(),
          lockerCode: lockerCode.trim().toUpperCase(),
        },
      },
    );
    return response.data;
  },
};
