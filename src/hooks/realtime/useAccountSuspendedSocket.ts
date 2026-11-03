import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { createNotificationSocket } from "@/services/socket";

// Hook lắng nghe sự kiện tài khoản cư dân bị tạm khóa khi đang mở ứng dụng và chuyển ngay sang màn trạng thái tài khoản
export const useAccountSuspendedSocket = () => {
  const router = useRouter();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const userId = useAuthStore((state) => state.user.id);
  const role = useAuthStore((state) => state.user.role);
  const isSuspended = useAuthStore(
    (state) => state.user.approvalStatus === "SUSPENDED",
  );

  useEffect(() => {
    if (!isLoggedIn || !userId || role !== "RESIDENT" || isSuspended) return;

    const socket = createNotificationSocket();

    socket.on("connect", () => {
      socket.emit("join_resident", { residentId: userId });
    });

    socket.on("ACCOUNT_SUSPENDED", async () => {
      await useAuthStore.getState().handleAccountSuspended();
      router.replace("/(auth)/approval-status" as any);
    });

    return () => {
      socket.disconnect();
    };
  }, [isLoggedIn, userId, role, isSuspended, router]);
};
