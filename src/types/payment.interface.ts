// Định nghĩa các giao diện và kiểu dữ liệu thanh toán VietQR NAPAS 247

// Thông tin tài khoản ngân hàng thụ hưởng của Ban Quản Lý Tòa Nhà
export interface PaymentRecipientAccount {
  bankBin: string;
  bankName?: string;
  accountNumber: string;
  accountName: string;
}

// Kết quả kiểm tra phí lưu kho và thời hạn nhận bưu phẩm
export interface FeeInfoResponse {
  isOverdue: boolean;
  feeDue: number;
  hoursElapsed: number;
  currentTier: 'FREE' | 'TIER_1' | 'TIER_2' | 'RETRIEVAL';
  isPendingRetrieval: boolean;
  baseFee: number;
  overdueFee: number;
  paidUntil?: string;
}

// Tham số yêu cầu tạo phiên thanh toán mở tủ quá hạn
export interface CreatePaymentIntentPayload {
  packageId: string;
  extensionHours?: number;
  paymentType?: 'OVERDUE_PICKUP' | 'STORAGE_EXTENSION';
}

// Kết quả phản hồi phiên thanh toán SePay / VietQR cho bưu phẩm
export interface PaymentIntentResponse {
  orderCode: number;
  amount: number;
  description: string;
  recipientAccount?: PaymentRecipientAccount;
  paymentUrl?: string;
  qrCodeUrl: string;
  qrPayload?: string;
  expiresAt: string;
}

// Tham số yêu cầu đăng ký gói tháng VIP
export interface CreateSubscriptionIntentPayload {
  buildingId?: string;
}

// Kết quả phản hồi phiên thanh toán gói dịch vụ tháng
export interface SubscriptionIntentResponse {
  orderCode: number;
  amount: number;
  description: string;
  recipientAccount?: PaymentRecipientAccount;
  paymentUrl?: string;
  qrCodeUrl: string;
  qrPayload?: string;
  expiresAt: string;
  type?: string;
}

// Kết quả tra cứu trạng thái giao dịch phục vụ cơ chế Auto-Polling
export interface PaymentStatusResponse {
  orderCode: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';
  paymentType?: string;
  amount: number;
  paidAt?: string;
  paidUntil?: string;
  boxNumber?: number;
  isKiosk?: boolean;
}

// Tham số xác nhận thanh toán giả lập Sandbox
export interface SandboxConfirmPayload {
  orderCode: number;
}

// Kết quả phản hồi sau khi xác nhận thanh toán thành công
export interface SandboxConfirmResponse {
  success: boolean;
  message: string;
  paidUntil?: string;
  subscriptionExpiresAt?: string;
  boxNumber?: number;
}
