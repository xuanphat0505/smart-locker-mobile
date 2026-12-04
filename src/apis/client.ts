import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  isAxiosError,
  create,
} from "axios";
import { Platform } from "react-native";
import { ENDPOINTS } from "./endpoints";
import {
  getStoredAccessToken,
  getStoredRefreshToken,
  clearStoredTokens,
  saveStoredTokens,
} from "@/services/storage";

// Xác định địa chỉ API cơ sở theo môi trường và thiết bị
const getBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // Android Emulator sử dụng 10.0.2.2 để kết nối máy tính chủ (host machine)
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000";
  }
  // iOS Simulator hoặc Web sử dụng localhost
  return "http://localhost:3000";
};

export const BASE_URL = getBaseUrl();
console.log("[ApiClient] Initialized BASE_URL:", BASE_URL);

// Khởi tạo Axios Instance chính cho ứng dụng
export const apiClient = create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request Interceptor: Tự động đính kèm Bearer Token vào tiêu đề HTTP
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getStoredAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Hàng đợi quản lý các request bị hoãn trong quá trình làm mới token
interface QueueItem {
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

// Xử lý thông báo giải phóng các request trong hàng đợi
const processQueue = (
  error: AxiosError | null,
  token: string | null = null,
) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Hàm xử lý do store đăng ký, được gọi khi phiên đăng nhập không thể khôi phục
let sessionExpiredHandler: (() => void) | null = null;

// Đăng ký hàm xử lý hết phiên bằng callback để tránh import vòng giữa client và store
export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  sessionExpiredHandler = handler;
};

// Xác định refresh token đã bị từ chối thật sự: thiếu token hoặc máy chủ trả 401/403, còn lỗi mạng và timeout thì giữ phiên
const isRefreshRejected = (error: unknown): boolean => {
  if (!isAxiosError(error)) return true;
  const status = error.response?.status;
  return status === 401 || status === 403;
};

// Response Interceptor: Tự động làm mới Token khi gặp mã 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Bỏ qua nếu lỗi không phải 401 hoặc request là API đăng nhập/refresh token
    if (
      !error.response ||
      error.response.status !== 401 ||
      originalRequest.url?.includes(ENDPOINTS.AUTH.LOGIN) ||
      originalRequest.url?.includes(ENDPOINTS.AUTH.REFRESH_TOKEN)
    ) {
      return Promise.reject(error);
    }

    // Nếu request này đã retry một lần nhưng vẫn 401
    if (originalRequest._retry) {
      await clearStoredTokens();
      return Promise.reject(error);
    }

    // Nếu đang trong quá trình refresh token, đưa request vào hàng đợi chờ
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return apiClient(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const storedRefreshToken = await getStoredRefreshToken();
      if (!storedRefreshToken) {
        throw new Error("Không tìm thấy Refresh Token");
      }

      // Gọi API cấp mới token bằng axios riêng biệt tránh đệ quy
      const response = await axios.post<{
        accessToken: string;
        refreshToken: string;
      }>(
        `${BASE_URL}${ENDPOINTS.AUTH.REFRESH_TOKEN}`,
        { refreshToken: storedRefreshToken },
        { headers: { "Content-Type": "application/json" } },
      );

      const { accessToken, refreshToken: newRefreshToken } = response.data;

      // Lưu cặp token mới vào SecureStore (Token Rotation)
      await saveStoredTokens(accessToken, newRefreshToken);

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      }

      processQueue(null, accessToken);
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError as AxiosError, null);
      if (isRefreshRejected(refreshError)) {
        await clearStoredTokens();
        sessionExpiredHandler?.();
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

// Rút gọn lỗi thành một dòng gồm phương thức, đường dẫn, mã trạng thái và thông báo để ghi log mà không lộ token hay dữ liệu đã gửi
export const describeErrorForLog = (error: unknown): string => {
  if (isAxiosError(error)) {
    const method = error.config?.method?.toUpperCase() ?? "";
    const url = error.config?.url ?? "";
    const status = error.response?.status ?? error.code ?? "NO_RESPONSE";
    return `${method} ${url} -> ${status}: ${error.message}`;
  }
  return error instanceof Error ? error.message : String(error);
};

// Lấy riêng thông báo lỗi do máy chủ trả về, gộp thành một chuỗi khi máy chủ gửi nhiều thông báo
export const getServerMessage = (error: unknown): string | undefined => {
  const message = (
    error as { response?: { data?: { message?: string | string[] } } } | undefined
  )?.response?.data?.message;
  return Array.isArray(message) ? message.join(", ") : message;
};

// Lỗi gọi API mà không nhận được phản hồi nào từ máy chủ, như mất mạng hoặc quá thời gian chờ
export const isNetworkError = (error: unknown): boolean =>
  isAxiosError(error) && !error.response;

// Lấy mã trạng thái HTTP của lỗi gọi API, trả về undefined khi lỗi không đến từ máy chủ
export const getErrorStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";
const TIMEOUT_ERROR_MESSAGE = "The server took too long to respond. Please check your connection.";
const NETWORK_ERROR_MESSAGE = "Cannot reach the server. Please check your internet connection.";

// Chọn câu báo lỗi cho lỗi gọi API mà máy chủ không gửi thông báo, phân biệt quá thời gian chờ và mất mạng, còn lại dùng câu dự phòng
const getAxiosFallbackMessage = (error: AxiosError, fallback: string): string => {
  if (error.code === "ECONNABORTED" || error.message?.toLowerCase().includes("timeout")) {
    return TIMEOUT_ERROR_MESSAGE;
  }
  if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
    return NETWORK_ERROR_MESSAGE;
  }
  return fallback;
};

// Lấy câu báo lỗi để hiển thị, ưu tiên thông báo của máy chủ, sau đó là lỗi mạng, lỗi do chính ứng dụng ném ra, cuối cùng là câu dự phòng
export const getErrorMessage = (error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string => {
  if (__DEV__) {
    console.log("[ApiClient] Error occurred with BASE_URL:", BASE_URL, describeErrorForLog(error));
  }
  const serverMessage = getServerMessage(error);
  if (serverMessage) return serverMessage;
  if (isAxiosError(error)) return getAxiosFallbackMessage(error, fallback);
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
