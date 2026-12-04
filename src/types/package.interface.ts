import { BoxSize } from './locker.interface';

// Trạng thái vòng đời của bưu kiện
export type PackageStatus =
  | 'PENDING_DEPOSIT'
  | 'DEPOSIT_CANCELLED'
  | 'WAITING_FOR_PICKUP'
  | 'PICKED_UP'
  | 'OVERDUE'
  | 'RETURNED';

// Dữ liệu tài xế gửi kiện hàng vào ngăn tủ
export interface DropOffPackagePayload {
  lockerCode: string;
  receiverPhone: string;
  shipperPhone: string;
  shipperName?: string;
  carrierName: string;
  boxNumber: number;
  boxSize: BoxSize;
  trackingNumber: string;
  sessionToken?: string;
  note?: string;
}

// Kết quả phản hồi khi gửi hàng vào tủ thành công
export interface DropOffResponse {
  message: string;
  package: {
    _id: string;
    trackingNumber: string;
    receiverName: string;
    receiverPhone: string;
    apartment: string;
    boxNumber: number;
    boxSize: BoxSize;
    status: PackageStatus;
    droppedOffAt: string;
    expiredAt: string;
  };
  depositToken: string;
  depositExpiresAt: string;
  action: {
    command: string;
    boxNumber: number;
  };
}

// Kết quả tra cứu trạng thái lượt gửi hàng; package chỉ có khi server đã xác nhận bằng cảm biến
export interface DepositStatusResponse {
  packageId: string;
  status: PackageStatus;
  doorOpened: boolean;
  depositExpiresAt?: string;
  cancelReason?: string;
  package?: {
    _id: string;
    trackingNumber: string;
    receiverName: string;
    receiverPhone: string;
    apartment: string;
    boxNumber: number;
    boxSize: BoxSize;
    pinCode: string;
    shipperName?: string;
    status: PackageStatus;
    droppedOffAt: string;
    expiredAt: string;
  };
}

// Bưu kiện server trả về khi giữ chỗ ngăn, có thêm mã nhận hàng và tên tài xế khi cảm biến đã xác nhận
export type DeliveredPackage = DropOffResponse["package"] & {
  pinCode?: string;
  shipperName?: string;
};

// Cấu trúc một bưu kiện trong danh sách hiển thị của cư dân
export interface PackageItem {
  _id: string;
  trackingNumber: string;
  lockerName: string;
  lockerCode: string;
  locationDescription?: string;
  boxNumber: number;
  boxSize: BoxSize;
  pinCode: string;
  qrCodeToken: string;
  status: PackageStatus;
  carrierName: string;
  shipperName?: string;
  shipperPhone?: string;
  droppedOffAt: string;
  expiredAt: string;
  pickedUpAt?: string;
  returnedAt?: string;
  note?: string;
}

// Số lượng bưu kiện của cư dân theo từng trạng thái, tính trên toàn bộ danh sách
export interface PackageListCounts {
  total: number;
  ready: number;
  overdue: number;
  delivered: number;
}

// Một trang danh sách bưu kiện kèm số lượng theo trạng thái và thông tin phân trang
export interface PackageListPage {
  data: PackageItem[];
  counts: PackageListCounts;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
  };
}

// Chi tiết kiện hàng đầy đủ
export interface PackageDetail {
  _id: string;
  trackingNumber: string;
  lockerId: {
    _id: string;
    name: string;
    code: string;
    locationDescription?: string;
  };
  boxId: string;
  boxNumber: number;
  boxSize: BoxSize;
  buildingId: {
    _id: string;
    name: string;
    code: string;
    address?: string;
  };
  residentId: string;
  receiverPhone: string;
  receiverName: string;
  apartment: string;
  shipperPhone: string;
  shipperName?: string;
  carrierName: string;
  pinCode: string;
  qrCodeToken: string;
  failedAttempts: number;
  status: PackageStatus;
  droppedOffAt: string;
  pickedUpAt?: string;
  returnedAt?: string;
  expiredAt: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// Kết quả phản hồi khi lấy mã QR Token động
export interface QrTokenResponse {
  qrCodeToken: string;
  expiredAt: string;
  status: PackageStatus;
}

// Dữ liệu mở tủ nhận hàng bằng mã OTP
export interface PickupOtpPayload {
  lockerCode: string;
  pinCode: string;
  qrProofToken?: string;
}

// Dữ liệu mở tủ nhận hàng bằng mã QR
export interface PickupQrPayload {
  lockerCode: string;
  qrCodeToken: string;
}

// Kết quả phản hồi khi mở tủ nhận hàng (hoặc yêu cầu nộp phí quá hạn)
export interface PickupResponse {
  requiresPayment?: boolean;
  message: string;
  package?: {
    _id: string;
    trackingNumber: string;
    status: PackageStatus;
    pickedUpAt?: string;
  };
  packageId?: string;
  boxNumber?: number;
  action?: string;
  feeAmount?: number;
  orderCode?: number;
  paymentUrl?: string;
  qrPayload?: string;
  qrCodeUrl?: string;
  recipientAccount?: {
    bankBin: string;
    accountNumber: string;
    accountName: string;
  };
  description?: string;
  expiresAt?: string;
}

// Dữ liệu yêu cầu gửi mã OTP tới tài xế
export interface SendShipperOtpPayload {
  phone: string;
}

// Kết quả phản hồi khi gửi OTP thành công
export interface SendShipperOtpResponse {
  success: boolean;
  message: string;
  expiresInSeconds: number;
  devOtp?: string;
}

// Dữ liệu xác minh mã OTP của tài xế
export interface VerifyShipperOtpPayload {
  phone: string;
  otp: string;
  name?: string;
}

// Kết quả phản hồi khi xác thực OTP thành công
export interface VerifyShipperOtpResponse {
  success: boolean;
  message: string;
  sessionToken: string;
  phone: string;
  name: string;
  nameStatus?: string;
  expiresAt: string;
}
