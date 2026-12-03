import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { UserProfile, UserRole, ApprovalStatus } from "@/types";
import {
  saveStoredTokens,
  clearStoredTokens,
  getStoredAccessToken,
  TOKEN_STORAGE_KEYS,
} from "@/services/storage";
import { normalizeRole } from "@/utils/normalize";
import { DEFAULT_AVATAR_URL } from "@/constants";
import { userApi } from "@/apis/userApi";
import { setSessionExpiredHandler } from "@/apis/client";
import { useAssistantStore } from "@/store/useAssistantStore";

interface AuthState {
  isLoggedIn: boolean;
  isRestoring: boolean;
  sessionExpired: boolean;
  currentRole: UserRole;
  user: UserProfile;
  setRole: (role: UserRole) => void;
  switchRole: () => void;
  setAuthSession: (
    user: UserProfile,
    accessToken: string,
    refreshToken: string,
  ) => Promise<void>;
  restoreSession: () => Promise<boolean>;
  fetchProfile: () => Promise<void>;
  updateApprovalStatus: (status: ApprovalStatus, reason?: string) => void;
  updateAvatar: (avatarUrl?: string) => void;
  applyProfileUpdate: (remoteProfile: UserProfile) => void;
  updateTwoFactorStatus: (enabled: boolean) => void;
  updateFaceAuthStatus: (enabled: boolean, enrolledAt?: string) => void;
  logout: () => Promise<void>;
  handleAccountSuspended: () => Promise<void>;
  clearSessionExpired: () => void;
}

// Dữ liệu khởi tạo ban đầu cho Cư Dân
const DEFAULT_RESIDENT: UserProfile = {
  id: "",
  name: "Người dùng",
  email: "",
  phone: "",
  role: "RESIDENT",
  apartment: undefined,
  buildingName: undefined,
  approvalStatus: "PENDING",
  avatar: DEFAULT_AVATAR_URL,
  twoFactorEnabled: false,
  subscriptionStatus: "INACTIVE",
  faceAuth: { enabled: false },
};

// Dữ liệu khởi tạo ban đầu cho Shipper
const DEFAULT_SHIPPER: UserProfile = {
  id: "",
  name: "Tài xế giao hàng",
  email: "",
  phone: "",
  role: "SHIPPER",
  carrierName: undefined,
  shipperCode: undefined,
  approvalStatus: "ACTIVE",
  avatar: DEFAULT_AVATAR_URL,
  twoFactorEnabled: false,
  subscriptionStatus: "INACTIVE",
};

// Chuyển đổi UserProfile từ server sang UserProfile hiển thị trên Mobile
const mapUserDataToProfile = (
  data: Partial<UserProfile> & { _id?: string },
): UserProfile => {
  const normalizedRole = normalizeRole(data.role || "RESIDENT");
  return {
    id: data.id || data._id || "user-unknown",
    name: data.name || "Người dùng",
    email: data.email || "",
    phone: data.phone || "",
    role: normalizedRole,
    apartment: data.apartment,
    buildingId: data.buildingId,
    buildingName: data.buildingName,
    carrierName: data.carrierName,
    approvalStatus: data.approvalStatus,
    rejectedReason: data.rejectedReason,
    avatar: data.avatar || DEFAULT_AVATAR_URL,
    assignedLocker: data.assignedLocker,
    buildingHotline: data.buildingHotline,
    buildingEmail: data.buildingEmail,
    twoFactorEnabled: Boolean(data.twoFactorEnabled),
    subscriptionStatus: data.subscriptionStatus || "INACTIVE",
    subscriptionExpiresAt: data.subscriptionExpiresAt,
    faceAuth: data.faceAuth
      ? {
          enabled: Boolean(data.faceAuth.enabled),
          enrolledAt: data.faceAuth.enrolledAt,
        }
      : { enabled: false },
    shipperCode:
      normalizedRole === "SHIPPER"
        ? `#SH-${(data.id || data._id || "0000").slice(-4).toUpperCase()}`
        : undefined,
  };
};

// Store quản lý trạng thái xác thực và phiên làm việc của người dùng
export const useAuthStore = create<AuthState>((set, get) => ({
  isLoggedIn: false,
  isRestoring: true,
  sessionExpired: false,
  currentRole: "RESIDENT",
  user: DEFAULT_RESIDENT,

  // Cập nhật trạng thái duyệt tài khoản cư dân
  updateApprovalStatus: (status: ApprovalStatus, reason?: string) =>
    set((state) => {
      const updatedUser: UserProfile = {
        ...state.user,
        approvalStatus: status,
        rejectedReason:
          reason !== undefined ? reason : state.user.rejectedReason,
      };
      try {
        SecureStore.setItemAsync(
          TOKEN_STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser),
        ).catch(() => {});
      } catch {}
      return { user: updatedUser };
    }),

  // Lưu hồ sơ mới nhận từ máy chủ sau khi người dùng tự sửa tên hoặc số điện thoại
  applyProfileUpdate: (remoteProfile: UserProfile) => {
    const updatedUser = mapUserDataToProfile(remoteProfile);
    set({ user: updatedUser });
    SecureStore.setItemAsync(
      TOKEN_STORAGE_KEYS.USER_DATA,
      JSON.stringify(updatedUser),
    ).catch(() => {});
  },

  // Cập nhật ảnh đại diện người dùng và đồng bộ vào bộ nhớ an toàn thiết bị
  updateAvatar: (avatarUrl?: string) =>
    set((state) => {
      const updatedUser: UserProfile = {
        ...state.user,
        avatar: avatarUrl || DEFAULT_AVATAR_URL,
      };
      try {
        SecureStore.setItemAsync(
          TOKEN_STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser),
        ).catch(() => {});
      } catch {}
      return { user: updatedUser };
    }),

  // Cập nhật trạng thái bảo mật xác thực hai bước TOTP
  updateTwoFactorStatus: (enabled: boolean) =>
    set((state) => {
      const updatedUser: UserProfile = {
        ...state.user,
        twoFactorEnabled: enabled,
      };
      try {
        SecureStore.setItemAsync(
          TOKEN_STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser),
        ).catch(() => {});
      } catch {}
      return { user: updatedUser };
    }),

  // Cập nhật trạng thái nhận diện khuôn mặt Face ID
  updateFaceAuthStatus: (enabled: boolean, enrolledAt?: string) =>
    set((state) => {
      const updatedUser: UserProfile = {
        ...state.user,
        faceAuth: {
          enabled,
          enrolledAt:
            enrolledAt || (enabled ? new Date().toISOString() : undefined),
        },
      };
      try {
        SecureStore.setItemAsync(
          TOKEN_STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser),
        ).catch(() => {});
      } catch {}
      return { user: updatedUser };
    }),

  // Cập nhật vai trò người dùng thủ công
  setRole: (role: UserRole) =>
    set({
      currentRole: role,
      user: role === "SHIPPER" ? DEFAULT_SHIPPER : DEFAULT_RESIDENT,
    }),

  // Chuyển đổi qua lại giữa vai trò Cư Dân và Shipper
  switchRole: () =>
    set((state) => {
      const nextRole: UserRole =
        state.currentRole === "RESIDENT" ? "SHIPPER" : "RESIDENT";
      return {
        currentRole: nextRole,
        user: nextRole === "SHIPPER" ? DEFAULT_SHIPPER : DEFAULT_RESIDENT,
      };
    }),

  // Lưu phiên đăng nhập thành công gồm token và thông tin người dùng
  setAuthSession: async (
    userData: UserProfile,
    accessToken: string,
    refreshToken: string,
  ) => {
    const profile = mapUserDataToProfile(userData);
    await saveStoredTokens(accessToken, refreshToken);
    try {
      await SecureStore.setItemAsync(
        TOKEN_STORAGE_KEYS.USER_DATA,
        JSON.stringify(profile),
      );
    } catch {}

    set({
      isLoggedIn: true,
      currentRole: profile.role,
      user: profile,
      isRestoring: false,
    });
  },

  // Khôi phục phiên làm việc từ SecureStore khi mở lại ứng dụng
  restoreSession: async (): Promise<boolean> => {
    try {
      const token = await getStoredAccessToken();
      if (!token) {
        set({ isLoggedIn: false, isRestoring: false });
        return false;
      }

      const storedUserStr = await SecureStore.getItemAsync(
        TOKEN_STORAGE_KEYS.USER_DATA,
      );
      if (storedUserStr) {
        const storedUser = JSON.parse(storedUserStr) as UserProfile;
        set({
          isLoggedIn: true,
          currentRole: storedUser.role,
          user: storedUser,
          isRestoring: false,
        });
        return true;
      }

      set({ isLoggedIn: true, isRestoring: false });
      return true;
    } catch {
      set({ isLoggedIn: false, isRestoring: false });
      return false;
    }
  },

  // Đồng bộ thông tin hồ sơ người dùng mới nhất từ máy chủ
  fetchProfile: async () => {
    try {
      const remoteProfile = await userApi.getProfile();
      const updatedUser = mapUserDataToProfile(remoteProfile);
      set({ user: updatedUser });
      try {
        await SecureStore.setItemAsync(
          TOKEN_STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser),
        );
      } catch {}
    } catch {}
  },

  // Đăng xuất và xóa sạch phiên làm việc trên thiết bị
  logout: async () => {
    await clearStoredTokens();
    // Xóa hội thoại trợ lý trong bộ nhớ để tài khoản đăng nhập sau không thấy nội dung của tài khoản trước
    useAssistantStore.getState().reset();
    set({
      isLoggedIn: false,
      user: DEFAULT_RESIDENT,
      currentRole: "RESIDENT",
    });
  },

  // Xử lý khi tài khoản bị tạm khóa lúc đang dùng: thu hồi token nhưng giữ hồ sơ để màn trạng thái hiển thị lý do
  handleAccountSuspended: async () => {
    if (get().user.approvalStatus === "SUSPENDED") return;
    get().updateApprovalStatus("SUSPENDED");
    await clearStoredTokens();
    useAssistantStore.getState().reset();
  },

  // Xóa cờ báo phiên đã hết hạn sau khi giao diện đã thông báo cho người dùng
  clearSessionExpired: () => set({ sessionExpired: false }),
}));

// Khi refresh token bị từ chối thì đăng xuất và đánh dấu để giao diện đưa người dùng về màn đăng nhập
setSessionExpiredHandler(() => {
  const { isLoggedIn, user, logout } = useAuthStore.getState();
  // Bỏ qua khi chưa đăng nhập hoặc tài khoản đã được xử lý ở trạng thái bị khóa
  if (!isLoggedIn || user.approvalStatus === "SUSPENDED") return;
  logout().then(() => useAuthStore.setState({ sessionExpired: true }));
});
