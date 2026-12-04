import { useState, useCallback, useEffect } from "react";
import { useRouter } from "expo-router";
import { authApi } from "@/apis/authApi";
import {
  LoginDto,
  RegisterResidentDto,
  RegisterResponse,
  LoginResponse,
} from "@/types";
import { getErrorMessage } from "@/apis/client";
import { useAuthStore } from "@/store/useAuthStore";
import { useShallow } from "zustand/react/shallow";

// Hook tùy chỉnh quản lý toàn bộ luồng xác thực đăng nhập, đăng ký và đăng xuất
export const useAuth = () => {
  const router = useRouter();
  const {
    isLoggedIn,
    isRestoring,
    currentRole,
    user,
    setRole,
    switchRole,
    setAuthSession,
    restoreSession,
    logout: clearStoreSession,
  } = useAuthStore(
    useShallow((state) => ({
      isLoggedIn: state.isLoggedIn,
      isRestoring: state.isRestoring,
      currentRole: state.currentRole,
      user: state.user,
      setRole: state.setRole,
      switchRole: state.switchRole,
      setAuthSession: state.setAuthSession,
      restoreSession: state.restoreSession,
      logout: state.logout,
    })),
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tự động kiểm tra khôi phục phiên đăng nhập khi khởi tạo Hook lần đầu
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // Xử lý gọi API đăng nhập tài khoản
  const login = useCallback(
    async (dto: LoginDto): Promise<LoginResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await authApi.login(dto);

        // Nếu tài khoản kích hoạt 2FA, trả về response chứa tempToken mà không lưu phiên
        if ("require2FA" in response && response.require2FA === true) {
          return response;
        }

        await setAuthSession(
          response.user,
          response.accessToken,
          response.refreshToken,
        );

        // Kiểm tra quyền phê duyệt cư dân trước khi vào giao diện bên trong
        const isActive = response.user.approvalStatus === "ACTIVE";

        if (response.user.role === "RESIDENT" && !isActive) {
          router.replace("/(auth)/approval-status" as any);
        } else {
          router.replace("/(tabs)");
        }
        return response;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [router, setAuthSession],
  );

  // Xử lý gọi API đăng ký tài khoản Cư Dân
  const registerResident = useCallback(
    async (dto: RegisterResidentDto): Promise<RegisterResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await authApi.registerResident(dto);
        return response;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // Xử lý đăng xuất tài khoản và chuyển hướng về màn hình Đăng Nhập
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout().catch(() => {});
    } finally {
      await clearStoreSession();
      setIsLoading(false);
      router.replace("/(auth)/login" as any);
    }
  }, [clearStoreSession, router]);

  return {
    isLoggedIn,
    isRestoring,
    currentRole,
    user,
    isLoading,
    error,
    login,
    registerResident,
    logout,
    setRole,
    switchRole,
    restoreSession,
  };
};
