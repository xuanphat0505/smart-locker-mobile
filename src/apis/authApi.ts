import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  LoginDto,
  RegisterResidentDto,
  RefreshTokenDto,
  LoginResponse,
  RegisterResponse,
  TokensResponse,
} from '@/types';

// Dịch vụ API xử lý toàn bộ các tác vụ xác thực người dùng
export const authApi = {
  // Gửi thông tin đăng nhập tài khoản
  login: async (dto: LoginDto): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(ENDPOINTS.AUTH.LOGIN, dto);
    return response.data;
  },

  // Đăng ký tài khoản mới cho Cư Dân
  registerResident: async (dto: RegisterResidentDto): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>(
      ENDPOINTS.AUTH.REGISTER_RESIDENT,
      dto
    );
    return response.data;
  },

  // Cấp mới cặp mã Access Token và Refresh Token
  refreshToken: async (dto: RefreshTokenDto): Promise<TokensResponse> => {
    const response = await apiClient.post<TokensResponse>(
      ENDPOINTS.AUTH.REFRESH_TOKEN,
      dto
    );
    return response.data;
  },

  // Đăng xuất và vô hiệu hóa Refresh Token trên Server
  logout: async (): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(
      ENDPOINTS.AUTH.LOGOUT
    );
    return response.data;
  },

  // Gửi yêu cầu đặt lại mật khẩu qua email
  forgotPassword: async (email: string): Promise<{ statusCode: number; message: string }> => {
    const response = await apiClient.post<{ statusCode: number; message: string }>(
      ENDPOINTS.AUTH.FORGOT_PASSWORD,
      { email }
    );
    return response.data;
  },

  // Đặt lại mật khẩu mới với mã xác thực OTP
  resetPassword: async (
    email: string,
    otp: string,
    newPassword: string,
  ): Promise<{ statusCode: number; message: string }> => {
    const response = await apiClient.post<{ statusCode: number; message: string }>(
      ENDPOINTS.AUTH.RESET_PASSWORD,
      { email, otp, newPassword }
    );
    return response.data;
  },
};

