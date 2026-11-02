import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { UserProfile } from '@/types';

export interface UpdateProfilePayload {
  name: string;
}

export interface PhoneChangeOtpResponse {
  success: boolean;
  message: string;
  expiresInSeconds: number;
  devOtp?: string;
}

export interface UpdateAvatarResponse {
  statusCode: number;
  message: string;
  avatar: string;
}

export interface RemoveAvatarResponse {
  statusCode: number;
  message: string;
  avatar?: string;
}

// Dịch vụ API xử lý các tác vụ liên quan đến hồ sơ và ảnh đại diện người dùng
export const userApi = {
  // Lấy thông tin hồ sơ tài khoản hiện tại từ máy chủ
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>(ENDPOINTS.USERS.PROFILE);
    return response.data;
  },

  // Cập nhật họ tên, máy chủ trả về hồ sơ mới nhất
  updateProfile: async (dto: UpdateProfilePayload): Promise<UserProfile> => {
    const response = await apiClient.patch<UserProfile>(
      ENDPOINTS.USERS.UPDATE_PROFILE,
      dto,
    );
    return response.data;
  },

  // Yêu cầu máy chủ gửi mã OTP SMS tới số điện thoại mới
  requestPhoneChangeOtp: async (phone: string): Promise<PhoneChangeOtpResponse> => {
    const response = await apiClient.post<PhoneChangeOtpResponse>(
      ENDPOINTS.USERS.PHONE_CHANGE_OTP,
      { phone },
    );
    return response.data;
  },

  // Gửi mã OTP để xác nhận đổi số điện thoại, máy chủ trả về hồ sơ mới nhất
  verifyPhoneChange: async (phone: string, otp: string): Promise<UserProfile> => {
    const response = await apiClient.post<UserProfile>(
      ENDPOINTS.USERS.PHONE_CHANGE_VERIFY,
      { phone, otp },
    );
    return response.data;
  },

  // Tải lên ảnh đại diện mới qua định dạng multipart form data
  updateAvatar: async (formData: FormData): Promise<UpdateAvatarResponse> => {
    const response = await apiClient.patch<UpdateAvatarResponse>(
      ENDPOINTS.USERS.AVATAR,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  // Xóa ảnh đại diện hiện tại và phục hồi về trạng thái mặc định
  removeAvatar: async (): Promise<RemoveAvatarResponse> => {
    const response = await apiClient.delete<RemoveAvatarResponse>(
      ENDPOINTS.USERS.AVATAR,
    );
    return response.data;
  },

  // Gửi yêu cầu thay đổi mật khẩu tài khoản cá nhân
  changePassword: async (dto: { currentPassword: string; newPassword: string }): Promise<void> => {
    await apiClient.patch(ENDPOINTS.USERS.CHANGE_PASSWORD, dto);
  },

  // Cập nhật mã push token của thiết bị lên máy chủ để nhận thông báo đẩy
  updatePushToken: async (pushToken: string): Promise<void> => {
    await apiClient.patch(ENDPOINTS.USERS.UPDATE_PUSH_TOKEN, { pushToken });
  },
};

