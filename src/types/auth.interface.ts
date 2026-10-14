// Định nghĩa các vai trò trong hệ sinh thái Smart Locker
export type UserRole = 'RESIDENT' | 'SHIPPER' | 'ADMIN' | 'BQL';

// Trạng thái xét duyệt tài khoản từ Ban Quản Lý
export type ApprovalStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';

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
  twoFactorEnabled?: boolean;
  subscriptionStatus?: 'ACTIVE' | 'INACTIVE';
  subscriptionExpiresAt?: string;
  faceAuth?: {
    enabled: boolean;
    enrolledAt?: string;
  };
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
  faceImageBase64?: string;
  imagesBase64?: string[];
}

// Phản hồi khi đăng ký hoặc cập nhật dữ liệu nhận diện khuôn mặt
export interface EnrollFaceResponse {
  success: boolean;
  livenessScore: number;
  avatarUrl?: string;
  enrolledAt: string;
  enrolledPosesCount?: number;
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

// Phản hồi khi đăng nhập thành công trực tiếp
export interface SuccessLoginResponse extends TokensResponse {
  require2FA?: false;
  user: UserProfile;
}

// Phản hồi khi tài khoản yêu cầu xác thực hai bước TOTP
export interface Require2FAResponse {
  require2FA: true;
  tempToken: string;
  twoFactorMethod: 'TOTP';
}

// Kiểu dữ liệu phản hồi từ API đăng nhập
export type LoginResponse = SuccessLoginResponse | Require2FAResponse;

// Phản hồi khi khởi tạo khóa bí mật 2FA và mã QR
export interface TwoFactorGenerateResponse {
  secret: string;
  qrCodeDataUrl: string;
  otpauthUri?: string;
}

// DTO gửi yêu cầu kích hoạt xác thực hai bước TOTP
export interface TwoFactorTurnOnDto {
  code: string;
}

// Phản hồi khi kích hoạt xác thực hai bước thành công kèm mã dự phòng
export interface TwoFactorTurnOnResponse {
  message: string;
  recoveryCodes: string[];
}

// DTO gửi yêu cầu vô hiệu hóa xác thực hai bước TOTP
export interface TwoFactorTurnOffDto {
  currentPassword: string;
}

// DTO gửi yêu cầu xác thực bước thứ hai khi đăng nhập
export interface TwoFactorAuthenticateDto {
  tempToken: string;
  code: string;
  isRecoveryCode?: boolean;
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
