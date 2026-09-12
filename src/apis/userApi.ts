import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { UserProfile } from '@/types';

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

