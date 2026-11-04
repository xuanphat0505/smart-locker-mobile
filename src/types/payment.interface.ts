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
  // Mốc giờ lưu kho miễn phí áp dụng cho cư dân này (gói tháng có mốc dài hơn)
  freeUntilHours?: number;
  baseFee: number;
  overdueFee: number;
  paidUntil?: string;
  // Biểu phí của tòa nhà áp dụng cho đơn này, server đính kèm để màn hình không phải gọi thêm
  policy?: PricingPolicy;
}

// Cấu hình biểu phí lưu kho 4 chặng của tòa nhà (đơn vị giờ và VNĐ)
export interface PricingPolicy {
  monthlySubscriptionFee: number;
  perUseFee: number;
  subscriberFreeHours: number;
  t1Hours: number;
  t2Hours: number;
  t3Hours: number;
  feeX1: number;
  feeX2: number;
  maxOverdueFeeCap: number;
}

// Một chặng trong bảng phí do server tính sẵn cho gói tháng và khách lẻ
export interface PricingTier {
  tier: 'FREE' | 'TIER_1' | 'TIER_2' | 'RETRIEVAL';
  fromHours: number;
  toHours: number | null;
  subscriberFee: number;
  retailFee: number;
}

// Biểu phí dùng để hiển thị: cấu hình cùng bảng phí từng chặng
export interface PricingSnapshot {
  policy: PricingPolicy;
  tiers: PricingTier[];
}

// Phản hồi của API cư dân xem biểu phí tòa nhà mình
export interface ResidentPricingResponse extends PricingSnapshot {
  buildingId: string;
  buildingName: string;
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
  receivedAmount?: number;
  remainingAmount?: number;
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

// Trạng thái hóa đơn theo kiện hàng
export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

// Hóa đơn điện tử của một khoản thanh toán, pdfUrl chỉ có khi đã phát hành xong
export interface EInvoiceInfo {
  status: 'PROCESSING' | 'EMAILED' | 'FAILED';
  invoiceNumber?: string;
  pdfUrl?: string;
}

// Một dòng thanh toán trong hóa đơn: đã PAID hoặc khoản đã nhận ở phiên chờ chưa đủ tiền
export interface InvoicePayment {
  orderCode: number;
  amount: number;
  paidAt?: string;
  paymentType: string;
  status: 'PAID' | 'RECEIVED_PENDING';
  eInvoice?: EInvoiceInfo;
}

// Phiên chờ còn thiếu tiền kèm nội dung chuyển khoản để chuyển nốt
export interface InvoicePendingPayment {
  orderCode: number;
  transferContent?: string;
  remainingAmount: number;
  expiresAt?: string;
}

// Hóa đơn phí lưu kho của một kiện hàng
export interface Invoice {
  packageId: string;
  trackingNumber: string;
  lockerName?: string;
  boxNumber?: number;
  packageStatus: string;
  status: InvoiceStatus;
  currentTier: 'FREE' | 'TIER_1' | 'TIER_2' | 'RETRIEVAL' | null;
  totalFee: number;
  paidAmount: number;
  receivedPendingAmount: number;
  dueAmount: number;
  overpaidAmount: number;
  needsRefundReview: boolean;
  pendingPayment: InvoicePendingPayment | null;
  payments: InvoicePayment[];
}

// Biên nhận mua gói tháng, tách riêng khỏi hóa đơn kiện hàng
export interface SubscriptionReceipt {
  orderCode: number;
  amount: number;
  paidAt?: string;
  sepayTransactionId?: string;
  eInvoice?: EInvoiceInfo;
}

// Phản hồi của API hóa đơn của cư dân
export interface MyInvoicesResponse {
  asOf: string;
  invoices: Invoice[];
  subscriptionReceipts: SubscriptionReceipt[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
  };
}
