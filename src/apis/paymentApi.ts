import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  FeeInfoResponse,
  CreatePaymentIntentPayload,
  PaymentIntentResponse,
  CreateSubscriptionIntentPayload,
  SubscriptionIntentResponse,
  SandboxConfirmPayload,
  SandboxConfirmResponse,
  PaymentStatusResponse,
  ResidentPricingResponse,
  MyInvoicesResponse,
} from '@/types';

// Các hàm tương tác với Payment API xử lý thanh toán SePay và gói tháng VIP
export const paymentApi = {
  // Kiểm tra chi tiết phí lưu kho và hạn nhận bưu phẩm theo biểu phí 4 chặng
  checkFee: async (packageId: string): Promise<FeeInfoResponse> => {
    const response = await apiClient.get<FeeInfoResponse>(
      ENDPOINTS.PAYMENTS.CHECK_FEE(packageId),
    );
    return response.data;
  },

  // Lấy biểu phí lưu kho (mốc T1/T2/T3 và mức phí từng chặng) của tòa nhà mà cư dân đang thuộc về
  getPricingPolicy: async (): Promise<ResidentPricingResponse> => {
    const response = await apiClient.get<ResidentPricingResponse>(
      ENDPOINTS.PAYMENTS.PRICING_POLICY,
    );
    return response.data;
  },

  // Khởi tạo phiên thanh toán SePay cho bưu phẩm quá hạn lưu kho
  createPaymentIntent: async (
    payload: CreatePaymentIntentPayload,
  ): Promise<PaymentIntentResponse> => {
    const response = await apiClient.post<PaymentIntentResponse>(
      ENDPOINTS.PAYMENTS.CREATE_INTENT,
      payload,
    );
    return response.data;
  },

  // Khởi tạo phiên thanh toán SePay đăng ký gói tháng VIP 30k
  createSubscriptionIntent: async (
    payload: CreateSubscriptionIntentPayload,
  ): Promise<SubscriptionIntentResponse> => {
    const response = await apiClient.post<SubscriptionIntentResponse>(
      ENDPOINTS.PAYMENTS.SUBSCRIPTION_CREATE_INTENT,
      payload,
    );
    return response.data;
  },

  // Tra cứu trạng thái giao dịch thanh toán phục vụ cơ chế Auto-Polling
  getPaymentStatus: async (
    orderCode: number,
  ): Promise<PaymentStatusResponse> => {
    const response = await apiClient.get<PaymentStatusResponse>(
      ENDPOINTS.PAYMENTS.STATUS(orderCode),
    );
    return response.data;
  },

  // Xác nhận thanh toán thành công trong môi trường thử nghiệm Sandbox
  sandboxConfirm: async (
    payload: SandboxConfirmPayload,
  ): Promise<SandboxConfirmResponse> => {
    const response = await apiClient.post<SandboxConfirmResponse>(
      ENDPOINTS.PAYMENTS.SANDBOX_CONFIRM,
      payload,
    );
    return response.data;
  },

  // Lấy danh sách lịch sử giao dịch thanh toán của cư dân đang đăng nhập
  getMyPayments: async (): Promise<any[]> => {
    const response = await apiClient.get<any[]>(ENDPOINTS.PAYMENTS.MY_PAYMENTS);
    return response.data;
  },

  // Lấy hóa đơn theo từng kiện hàng của cư dân, có phân trang
  getMyInvoices: async (
    page = 1,
    limit = 20,
  ): Promise<MyInvoicesResponse> => {
    const response = await apiClient.get<MyInvoicesResponse>(
      ENDPOINTS.PAYMENTS.MY_INVOICES,
      { params: { page, limit } },
    );
    return response.data;
  },
};

