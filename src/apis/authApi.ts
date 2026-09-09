import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  LoginDto,
  RegisterResidentDto,
  RefreshTokenDto,
  LoginResponse,
  RegisterResponse,
  TokensResponse,
  TwoFactorGenerateResponse,
  TwoFactorTurnOnDto,
  TwoFactorTurnOnResponse,
  TwoFactorTurnOffDto,
  TwoFactorAuthenticateDto,
  SuccessLoginResponse,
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

  // Khởi tạo khóa bí mật 2FA và mã QR
  generate2faSecret: async (): Promise<TwoFactorGenerateResponse> => {
    const response = await apiClient.post<TwoFactorGenerateResponse>(
      ENDPOINTS.AUTH.TWO_FACTOR_GENERATE
    );
    return response.data;
  },

  // Kích hoạt xác thực hai bước sau khi xác thực mã OTP 6 số thành công
  turnOn2fa: async (dto: TwoFactorTurnOnDto): Promise<TwoFactorTurnOnResponse> => {
    const response = await apiClient.post<TwoFactorTurnOnResponse>(
      ENDPOINTS.AUTH.TWO_FACTOR_TURN_ON,
      dto
    );
    return response.data;
  },

  // Vô hiệu hóa xác thực hai bước kèm mật khẩu tài khoản hiện tại
  turnOff2fa: async (dto: TwoFactorTurnOffDto): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(
      ENDPOINTS.AUTH.TWO_FACTOR_TURN_OFF,
      dto
    );
    return response.data;
  },

  // Xác thực bước thứ hai khi đăng nhập bằng mã TOTP hoặc mã khôi phục
  authenticate2fa: async (
    dto: TwoFactorAuthenticateDto
  ): Promise<SuccessLoginResponse> => {
    const response = await apiClient.post<SuccessLoginResponse>(
      ENDPOINTS.AUTH.TWO_FACTOR_AUTHENTICATE,
      dto
    );
    return response.data;
  },
};

