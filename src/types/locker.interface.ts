// Trạng thái hoạt động của trạm tủ
export type LockerStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';

// Trạng thái sử dụng của từng ô tủ
export type BoxStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';

// Phân loại kích thước ô tủ
export type BoxSize = 'SMALL' | 'MEDIUM' | 'LARGE';

// Trạng thái cơ học của cánh cửa tủ
export type DoorStatus = 'CLOSED' | 'OPEN';

// Trạng thái của vòng đời lấy hàng
export type LockerStep = "idle" | "verifying" | "unlocked" | "error";

// Trạng thái của các hàng kiểm tra
export type AccessRowStatus = "passed" | "checking" | "failed" | "waiting" | "blocked";

// Cấu trúc thông tin trạm tủ thông minh
export interface Locker {
  _id: string;
  name: string;
  code: string;
  buildingId: string | {
    _id: string;
    name: string;
    code: string;
    address?: string;
  };
  totalBoxes: number;
  macAddress: string;
  status: LockerStatus;
  locationDescription?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

// Tình trạng kết nối phần cứng của trạm tủ; error chỉ có khi ứng dụng không kiểm tra được và tự coi trạm là OFFLINE
export interface LockerHealth {
  code: string;
  name: string;
  status: LockerStatus;
  isOnline: boolean;
  lastHeartbeatAt?: string | null;
  latencySeconds?: number | null;
  error?: string;
}

// Cấu trúc thông tin ngăn tủ con vật lý
export interface Box {
  _id: string;
  lockerId: string;
  boxNumber: number;
  size: BoxSize;
  status: BoxStatus;
  doorStatus: DoorStatus;
  hasItem: boolean;
  currentPackageId?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Kết quả tra cứu đối soát cư dân tòa nhà qua số điện thoại
export interface ReceiverLookupResult {
  found: boolean;
  receiverId: string;
  receiverName: string;
  apartment: string;
  buildingName: string;
  buildingId: string;
}
