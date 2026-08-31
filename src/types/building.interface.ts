// Định nghĩa cấu trúc dữ liệu Tòa Nhà nhận được từ Backend API
export interface Building {
  _id: string;
  name: string;
  code: string;
  address: string;
  totalFloors: number;
  totalApartments: number;
  hotline?: string;
  status: 'ACTIVE' | 'INACTIVE';
  description?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  distance?: number; // Khoảng cách tính bằng mét so với vị trí hiện tại của thiết bị
  createdAt: string;
  updatedAt: string;
}
