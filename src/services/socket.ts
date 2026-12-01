import { io, Socket } from "socket.io-client";
import { getStoredAccessToken } from "@/services/storage";

// Lấy địa chỉ máy chủ WebSocket thông báo từ biến môi trường
export const getSocketServerUrl = (): string => {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (apiUrl) {
    return apiUrl.replace(/\/api$/, "");
  }
  return "http://localhost:5005";
};

// Khởi tạo một kết nối Socket.IO tới namespace thông báo, gửi access token mới nhất mỗi lần bắt tay (kể cả khi kết nối lại)
export const createNotificationSocket = (): Socket => {
  const serverUrl = getSocketServerUrl();
  return io(`${serverUrl}/notifications`, {
    transports: ["websocket"],
    withCredentials: true,
    auth: (cb) => {
      getStoredAccessToken()
        .then((token) => cb(token ? { token } : {}))
        .catch(() => cb({}));
    },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });
};
