import { create } from 'zustand';

export type UserRole = 'RESIDENT' | 'SHIPPER';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  apartment?: string;
  buildingName?: string;
  carrierName?: string;
  shipperCode?: string;
}

interface AuthState {
  isLoggedIn: boolean;
  currentRole: UserRole;
  user: UserProfile;
  setRole: (role: UserRole) => void;
  switchRole: () => void;
  login: (role: UserRole, phone?: string) => void;
  logout: () => void;
}

const DEFAULT_RESIDENT: UserProfile = {
  id: 'user-01',
  name: 'Nguyễn Văn A',
  phone: '+84 987 654 321',
  role: 'RESIDENT',
  apartment: 'Căn hộ 12B',
  buildingName: 'Chung cư Green Park (Tòa A)',
};

const DEFAULT_SHIPPER: UserProfile = {
  id: 'shipper-01',
  name: 'Nguyễn Văn Giao',
  phone: '+84 912 345 678',
  role: 'SHIPPER',
  carrierName: 'GHTK - Giao Hàng Tiết Kiệm',
  shipperCode: '#GH-8829',
};

// Store quản lý trạng thái xác thực và phân quyền linh hoạt giữa Cư Dân và Shipper
export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: true,
  currentRole: 'RESIDENT',
  user: DEFAULT_RESIDENT,

  // Cập nhật vai trò người dùng
  setRole: (role: UserRole) =>
    set({
      currentRole: role,
      user: role === 'SHIPPER' ? DEFAULT_SHIPPER : DEFAULT_RESIDENT,
    }),

  // Chuyển đổi qua lại giữa vai trò Cư Dân và Shipper
  switchRole: () =>
    set((state) => {
      const nextRole: UserRole = state.currentRole === 'RESIDENT' ? 'SHIPPER' : 'RESIDENT';
      return {
        currentRole: nextRole,
        user: nextRole === 'SHIPPER' ? DEFAULT_SHIPPER : DEFAULT_RESIDENT,
      };
    }),

  // Đăng nhập tài khoản theo vai trò
  login: (role: UserRole, phone?: string) =>
    set({
      isLoggedIn: true,
      currentRole: role,
      user:
        role === 'SHIPPER'
          ? { ...DEFAULT_SHIPPER, phone: phone || DEFAULT_SHIPPER.phone }
          : { ...DEFAULT_RESIDENT, phone: phone || DEFAULT_RESIDENT.phone },
    }),

  // Đăng xuất khỏi hệ thống
  logout: () =>
    set({
      isLoggedIn: false,
    }),
}));
