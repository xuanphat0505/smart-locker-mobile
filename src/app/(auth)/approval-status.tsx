import React, { useState, useEffect, useRef } from "react";
import { ScrollView, Linking } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import { useShallow } from "zustand/react/shallow";
import { useAuth } from "@/hooks/auth/useAuth";
import { useResidentApprovalSocket } from "@/hooks/realtime/useResidentApprovalSocket";
import { useApprovalAnimation } from "@/hooks/auth/useApprovalAnimation";
import { ApprovalStatus } from "@/types/auth.interface";
import { registerAndSyncPushToken } from "@/services/pushNotification";
import {
  ApprovalHeader,
  LockerStatusTerminal,
  ApprovalStatusBanner,
  ApprovalInfoCard,
  ApprovalActions,
} from "@/components/molecules/auth";

// Màn hình trạng thái phê duyệt cư dân - Phép ẩn dụ ngăn tủ Smart Locker
export default function ApprovalStatusScreen() {
  const router = useRouter();
  const {
    user,
    fetchProfile,
  } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      fetchProfile: state.fetchProfile,
    })),
  );
  const { logout } = useAuth();

  const isInitiallyActive = user.approvalStatus === "ACTIVE";
  const [currentStatus, setCurrentStatus] = useState<ApprovalStatus>(
    user.approvalStatus === "REJECTED" || user.approvalStatus === "SUSPENDED"
      ? user.approvalStatus
      : isInitiallyActive
        ? "ACTIVE"
        : "PENDING",
  );
  const [isChecking, setIsChecking] = useState(false);

  // Đăng ký và đồng bộ mã push token thiết bị để nhận thông báo khi BQL duyệt
  useEffect(() => {
    registerAndSyncPushToken().catch(() => {});
  }, []);

  // Lưu timer chuyển trang để hủy khi rời màn hình, tránh điều hướng sau khi đăng xuất
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  // Hook điều khiển animation Lottie chỉ chạy khi hồ sơ được duyệt thành công
  const { isApproved, triggerApprovalSequence, handleAnimationFinish } =
    useApprovalAnimation({
      isInitiallyActive,
      onSequenceComplete: () => {
        setCurrentStatus("ACTIVE");
        redirectTimerRef.current = setTimeout(() => {
          router.replace("/(tabs)");
        }, 1500);
      },
    });

  // Đồng bộ giao diện theo trạng thái duyệt do máy chủ xác nhận trong hồ sơ
  useEffect(() => {
    const status = user.approvalStatus;
    if (status === "ACTIVE" && !isApproved) {
      triggerApprovalSequence();
    } else if (status === "REJECTED" || status === "SUSPENDED") {
      setCurrentStatus(status);
    }
  }, [user.approvalStatus, isApproved, triggerApprovalSequence]);

  // Sự kiện WebSocket chỉ là tín hiệu, trạng thái thật luôn được lấy lại từ máy chủ
  useResidentApprovalSocket({
    residentId: user.id,
    onApproved: () => {
      fetchProfile();
    },
    onRejected: () => {
      fetchProfile();
    },
  });

  // Kiểm tra lại thủ công trạng thái bằng cách tải lại hồ sơ từ máy chủ
  const handleCheckStatus = async () => {
    setIsChecking(true);
    await fetchProfile();
    setIsChecking(false);
  };

  // Mở trình gọi điện tới hotline Ban Quản Lý
  const handleCallHotline = () => {
    if (!user.buildingHotline) return;
    const cleanPhone = user.buildingHotline.replace(/[^0-9+]/g, "");
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {});
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ApprovalHeader
        buildingName={user.buildingName}
        onLogout={logout}
      />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingVertical: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <LockerStatusTerminal
          apartment={user.apartment}
          status={currentStatus}
          isApproved={isApproved}
          onAnimationFinish={handleAnimationFinish}
        />

        <ApprovalStatusBanner
          status={currentStatus}
          apartment={user.apartment}
          rejectedReason={user.rejectedReason}
        />

        <ApprovalInfoCard user={user} />

        <ApprovalActions
          status={currentStatus}
          isChecking={isChecking}
          onCheckStatus={handleCheckStatus}
          onCallHotline={handleCallHotline}
          hotline={user.buildingHotline}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
