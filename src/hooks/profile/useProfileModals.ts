import { useState, useCallback } from "react";

export type ProfileModal =
  | "editProfile"
  | "changePassword"
  | "support"
  | "guide"
  | "notifications"
  | "paymentGuide"
  | "history";

// Quản lý hộp thoại đang mở trên màn hình hồ sơ (mỗi lần chỉ mở một hộp thoại)
export function useProfileModals() {
  const [active, setActive] = useState<ProfileModal | null>(null);

  const open = useCallback((name: ProfileModal) => setActive(name), []);
  const close = useCallback(() => setActive(null), []);
  const isOpen = useCallback((name: ProfileModal) => active === name, [active]);

  return { open, close, isOpen };
}
