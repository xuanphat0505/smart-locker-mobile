// Định nghĩa các vai trò trong hệ sinh thái Smart Locker
export type UserRole = 'RESIDENT' | 'SHIPPER' | 'ADMIN' | 'BQL';

// Trạng thái xét duyệt tài khoản từ Ban Quản Lý
export type ApprovalStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';

// Thông tin trạm tủ được chỉ định cho cư dân
export interface AssignedLocker {
  id: string;
  name: string;
  code: string;
  status: 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';
  locationDescription?: string;
  totalBoxes?: number;
}

// Cấu trúc thông tin hồ sơ người dùng trong ứng dụng
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  apartment?: string;
  tower?: string;
  buildingId?: string;
  buildingName?: string;
  carrierName?: string;
  approvalStatus?: ApprovalStatus;
  rejectedReason?: string;
  avatar?: string;
  shipperCode?: string;
  assignedLocker?: AssignedLocker;
  buildingHotline?: string;
  buildingEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

// DTO gửi yêu cầu thay đổi mật khẩu tài khoản cá nhân
export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

// DTO gửi yêu cầu đăng nhập
export interface LoginDto {
  email: string;
  password: string;
}

// DTO gửi yêu cầu đăng ký Cư Dân
export interface RegisterResidentDto {
  name: string;
  email: string;
  password: string;
  phone: string;
  buildingId: string;
  apartment: string;
}


// DTO gửi yêu cầu làm mới token
export interface RefreshTokenDto {
  refreshToken: string;
}

// Cấu trúc cặp token trả về từ server
export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
}

// Phản hồi khi đăng nhập thành công
export interface LoginResponse extends TokensResponse {
  user: UserProfile;
}

// Phản hồi khi đăng ký thành công
export interface RegisterResponse {
  message: string;
  user: UserProfile;
}

// Cấu trúc phiên xác thực lưu trữ an toàn trong SecureStore
export interface AuthSession {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}
