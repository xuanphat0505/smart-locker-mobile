import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { Building } from '@/types';

// Dịch vụ API xử lý các tác vụ truy vấn danh mục Tòa Nhà
export const buildingApi = {
  // Lấy danh sách toàn bộ các tòa nhà đang hoạt động
  getBuildings: async (): Promise<Building[]> => {
    const response = await apiClient.get<Building[]>(ENDPOINTS.BUILDINGS.LIST);
    return response.data;
  },

  // Tìm kiếm danh sách các tòa nhà gần tọa độ GPS của thiết bị
  getNearbyBuildings: async (
    lat: number,
    lng: number,
    radius?: number,
  ): Promise<Building[]> => {
    const response = await apiClient.get<Building[]>(
      ENDPOINTS.BUILDINGS.NEARBY,
      {
        params: {
          lat,
          lng,
          ...(radius ? { radius } : {}),
        },
      },
    );
    return response.data;
  },

  // Lấy thông tin chi tiết của một tòa nhà theo mã id
  getBuildingDetail: async (id: string): Promise<Building> => {
    const response = await apiClient.get<Building>(
      ENDPOINTS.BUILDINGS.DETAIL(id),
    );
    return response.data;
  },
};
