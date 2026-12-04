import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  DropOffPackagePayload,
  DropOffResponse,
  DepositStatusResponse,
  PackageListPage,
  PackageDetail,
  QrTokenResponse,
  PickupOtpPayload,
  PickupQrPayload,
  PickupResponse,
  SendShipperOtpResponse,
  VerifyShipperOtpResponse,
} from '@/types';

// Dịch vụ API xử lý toàn bộ các tác vụ gửi và nhận bưu kiện
export const packageApi = {
  // Tài xế gửi kiện hàng vào ngăn tủ không cần tài khoản
  dropOffPackage: async (
    payload: DropOffPackagePayload,
  ): Promise<DropOffResponse> => {
    const response = await apiClient.post<DropOffResponse>(
      ENDPOINTS.PACKAGES.DROP_OFF,
      payload,
    );
    return response.data;
  },

  // Tra cứu trạng thái lượt gửi hàng bằng mã xác nhận được cấp lúc mở tủ
  getDepositStatus: async (
    id: string,
    depositToken: string,
  ): Promise<DepositStatusResponse> => {
    const response = await apiClient.get<DepositStatusResponse>(
      ENDPOINTS.PACKAGES.DEPOSIT_STATUS(id),
      { headers: { 'x-deposit-token': depositToken } },
    );
    return response.data;
  },

  // Cư dân lấy một trang bưu kiện của mình kèm số lượng theo trạng thái
  getMyPackages: async (
    page: number,
    limit: number,
  ): Promise<PackageListPage> => {
    const response = await apiClient.get<PackageListPage>(
      ENDPOINTS.PACKAGES.MY_PACKAGES,
      { params: { page, limit } },
    );
    return response.data;
  },

  // Xem thông tin chi tiết một kiện hàng cụ thể
  getPackageById: async (id: string): Promise<PackageDetail> => {
    const response = await apiClient.get<PackageDetail>(
      ENDPOINTS.PACKAGES.DETAIL(id),
    );
    return response.data;
  },

  // Lấy mã QR Token động phục vụ quét camera mở tủ
  getPackageQrToken: async (id: string): Promise<QrTokenResponse> => {
    const response = await apiClient.get<QrTokenResponse>(
      ENDPOINTS.PACKAGES.QR_TOKEN(id),
    );
    return response.data;
  },

  // Nhập mã OTP 6 số tại màn hình trạm tủ để nhận hàng
  pickupWithOtp: async (payload: PickupOtpPayload): Promise<PickupResponse> => {
    const response = await apiClient.post<PickupResponse>(
      ENDPOINTS.PACKAGES.PICKUP_OTP,
      payload,
    );
    return response.data;
  },

  // Quét mã QR token trước camera trạm tủ để nhận hàng
  pickupWithQr: async (payload: PickupQrPayload): Promise<PickupResponse> => {
    const response = await apiClient.post<PickupResponse>(
      ENDPOINTS.PACKAGES.PICKUP_QR,
      payload,
    );
    return response.data;
  },

  // Gửi mã xác thực OTP 6 số tới số điện thoại của tài xế
  sendShipperOtp: async (phone: string) => {
    const response = await apiClient.post<SendShipperOtpResponse>(
      ENDPOINTS.PACKAGES.SHIPPER_SEND_OTP,
      { phone },
    );
    return response.data;
  },

  // Xác minh mã OTP 6 số và nhận token phiên giao hàng tin cậy của tài xế
  verifyShipperOtp: async (phone: string, otp: string, name: string) => {
    const response = await apiClient.post<VerifyShipperOtpResponse>(
      ENDPOINTS.PACKAGES.SHIPPER_VERIFY_OTP,
      { phone, otp, name },
    );
    return response.data;
  },

  // Xác minh idToken từ Google Firebase và nhận token phiên giao hàng tin cậy
  verifyFirebaseToken: async (idToken: string, name: string) => {
    const response = await apiClient.post<VerifyShipperOtpResponse>(
      ENDPOINTS.PACKAGES.SHIPPER_VERIFY_FIREBASE_TOKEN,
      { idToken, name },
    );
    return response.data;
  },
};
