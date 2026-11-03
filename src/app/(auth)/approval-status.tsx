import React, { useState, useEffect } from "react";
import { ScrollView, Linking } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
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
  const { user, updateApprovalStatus } = useAuthStore();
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

  // Hook quản lý toàn bộ chuỗi diễn hoạt xoay ổ khóa 180 độ và nảy mở quai khóa
  const {
    isShackleOpen,
    pulseAnim,
    lockRotateAnim,
    lockScaleAnim,
    startPulseAnimation,
    triggerApprovalSequence,
  } = useApprovalAnimation({
    isInitiallyActive,
    onSequenceComplete: () => {
      setCurrentStatus("ACTIVE");
      updateApprovalStatus("ACTIVE");
      setTimeout(() => {
        router.replace("/(tabs)");
      }, 1500);
    },
  });

  // Bật nhịp thở đèn LED khi ở trạng thái chờ duyệt
  useEffect(() => {
    if (currentStatus === "PENDING") {
      const anim = startPulseAnimation();
      anim.start();
      return () => anim.stop();
    }
  }, [currentStatus, startPulseAnimation]);

  // Lắng nghe sự kiện phê duyệt hồ sơ thời gian thực qua WebSocket
  useResidentApprovalSocket({
    residentId: user.id,
    onApproved: () => {
      triggerApprovalSequence();
    },
    onRejected: (reason) => {
      updateApprovalStatus("REJECTED", reason);
      setCurrentStatus("REJECTED");
    },
  });

  // Kiểm tra lại thủ công trạng thái
  const handleCheckStatus = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
    }, 800);
  };

  // Mở trình gọi điện tới hotline Ban Quản Lý
  const handleCallHotline = () => {
    Linking.openURL("tel:19008888").catch(() => {});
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
          isShackleOpen={isShackleOpen}
          pulseAnim={pulseAnim}
          lockRotateAnim={lockRotateAnim}
          lockScaleAnim={lockScaleAnim}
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
        />
      </ScrollView>
    </SafeAreaView>
  );
}
