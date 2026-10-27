import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { EnrollFaceResponse } from '@/types';

export interface CheckLivenessResponse {
  statusCode: number;
  message: string;
  data: {
    isReal: boolean;
    livenessScore: number;
    spoofScore: number;
    inferenceTimeMs: number;
    verdict: 'REAL' | 'SPOOF';
  };
}

export interface EnrollFaceApiResponse {
  statusCode: number;
  message: string;
  data: EnrollFaceResponse;
}

// Dịch vụ API xử lý các tác vụ nhận diện khuôn mặt và kiểm tra tính chân thực AI
export const aiApi = {
  // Gửi ảnh khuôn mặt selfie chính diện để đăng ký hoặc cập nhật Face ID
  enrollFace: async (
    faceImageBase64: string | string[],
  ): Promise<EnrollFaceResponse> => {
    const payload =
      typeof faceImageBase64 === 'string'
        ? { faceImageBase64 }
        : { imagesBase64: faceImageBase64 };
    const response = await apiClient.post<EnrollFaceApiResponse>(
      ENDPOINTS.USERS.ENROLL_FACE,
      payload,
    );
    return response.data.data;
  },

  // Xóa dữ liệu khuôn mặt Face ID đã đăng ký của người dùng hiện tại
  removeFace: async (): Promise<void> => {
    await apiClient.delete(ENDPOINTS.USERS.REMOVE_FACE);
  },

  // Kiểm tra độ chân thực chống giả mạo của một ảnh khuôn mặt đơn lẻ
  checkLiveness: async (
    imageBase64: string,
  ): Promise<CheckLivenessResponse['data']> => {
    const response = await apiClient.post<CheckLivenessResponse>(
      ENDPOINTS.AI.CHECK_LIVENESS,
      { imageBase64 },
    );
    return response.data.data;
  },
};
