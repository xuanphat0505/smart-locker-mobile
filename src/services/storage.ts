import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store";

// Khóa lưu trữ an toàn trong SecureStore
export const TOKEN_STORAGE_KEYS = {
  ACCESS_TOKEN: "smart_locker_access_token",
  REFRESH_TOKEN: "smart_locker_refresh_token",
  USER_DATA: "smart_locker_user_data",
} as const;

// Lấy Access Token từ SecureStore
export const getStoredAccessToken = async (): Promise<string | null> => {
  try {
    return await getItemAsync(TOKEN_STORAGE_KEYS.ACCESS_TOKEN);
  } catch {
    return null;
  }
};

// Lấy Refresh Token từ SecureStore
export const getStoredRefreshToken = async (): Promise<string | null> => {
  try {
    return await getItemAsync(TOKEN_STORAGE_KEYS.REFRESH_TOKEN);
  } catch {
    return null;
  }
};

// Lưu cặp Access Token và Refresh Token vào SecureStore
export const saveStoredTokens = async (
  accessToken: string,
  refreshToken: string,
): Promise<void> => {
  try {
    await setItemAsync(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    await setItemAsync(TOKEN_STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  } catch (error) {
    console.error("Lỗi khi lưu token vào SecureStore:", error);
  }
};

// Xóa toàn bộ token khỏi SecureStore khi đăng xuất hoặc hết hạn phiên
export const clearStoredTokens = async (): Promise<void> => {
  try {
    await deleteItemAsync(TOKEN_STORAGE_KEYS.ACCESS_TOKEN);
    await deleteItemAsync(TOKEN_STORAGE_KEYS.REFRESH_TOKEN);
    await deleteItemAsync(TOKEN_STORAGE_KEYS.USER_DATA);
  } catch (error) {
    console.error("Lỗi khi xóa token khỏi SecureStore:", error);
  }
};
