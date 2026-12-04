import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { IoTInteractionSheet } from "@/components/organisms";
import { COLORS } from "@/constants/theme";
import {
  useLockerHardwareSocket,
  HardwareStatusPayload,
  DepositResultPayload,
} from "@/hooks/locker/useLockerHardwareSocket";
import { useDepositConfirmation } from "@/hooks/locker/useDepositConfirmation";
import { showErrorToast, showInfoToast } from "@/config/toastConfig";
import { DepositStatusResponse } from "@/types";

// Lý do hủy lượt gửi do server trả về, chuyển thành thông báo dễ hiểu
const CANCEL_MESSAGES: Record<string, string> = {
  EXPIRED_EMPTY: "No package was detected in the compartment in time.",
  EXPIRED_NO_SENSOR_DATA: "No sensor data was received from the locker.",
  MISSING_UNLOCK_TIME: "The deposit session is invalid.",
};

// Màn hình theo dõi và điều khiển tương tác phần cứng IoT trực tiếp thời gian thực
export default function LockerInteractionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isDevMode, setIsDevMode] = useState(false);

  const {
    activeDraft,
    simulateHardwareNextStep,
    completeCurrentDelivery,
    setHardwareStepBySensor,
    setHardwareStep,
    lastCreatedPackage,
    depositToken,
  } = useLockerStore(
    useShallow((state) => ({
      activeDraft: state.activeDraft,
      simulateHardwareNextStep: state.simulateHardwareNextStep,
      completeCurrentDelivery: state.completeCurrentDelivery,
      setHardwareStepBySensor: state.setHardwareStepBySensor,
      setHardwareStep: state.setHardwareStep,
      lastCreatedPackage: state.lastCreatedPackage,
      depositToken: state.depositToken,
    })),
  );

  // Server đã xác nhận bằng cảm biến: ghi nhận đơn với dữ liệu thật và chuyển sang màn hình thành công
  const handleDepositConfirmed = useCallback(
    (status: DepositStatusResponse) => {
      const newShipment = completeCurrentDelivery(status.package);
      router.replace({
        pathname: "/locker/success",
        params: {
          trackingCode: newShipment.trackingCode,
          lockerCode: newShipment.lockerCode,
          otpCode: newShipment.otpCode,
          mode: "SHIPPER",
        },
      });
    },
    [completeCurrentDelivery, router],
  );

  // Server hủy lượt gửi vì không phát hiện hàng: báo lỗi và quay lại màn chọn ngăn
  const handleDepositCancelled = useCallback(
    (status: DepositStatusResponse) => {
      showErrorToast(
        "Deposit Cancelled",
        CANCEL_MESSAGES[status.cancelReason || ""] ||
          "The deposit was cancelled. Please try again.",
      );
      setHardwareStep(1);
      router.replace("/locker/select");
    },
    [router, setHardwareStep],
  );

  // Theo dõi kết quả xác nhận từ server bằng cách hỏi định kỳ
  const { checkNow } = useDepositConfirmation({
    packageId: lastCreatedPackage?._id,
    depositToken,
    onConfirmed: handleDepositConfirmed,
    onCancelled: handleDepositCancelled,
  });

  // Khi server báo kết quả qua socket thì hỏi lại ngay để lấy dữ liệu đầy đủ
  const handleDepositResult = useCallback(
    (data: DepositResultPayload) => {
      if (data.packageId === lastCreatedPackage?._id) {
        checkNow();
      }
    },
    [lastCreatedPackage?._id, checkNow],
  );

  // Người dùng bấm xác nhận: chỉ hoàn tất khi server đã xác nhận, nếu chưa thì báo đang chờ
  const handleFinishDelivery = useCallback(async () => {
    const status = await checkNow();
    if (status?.status === "PENDING_DEPOSIT") {
      showInfoToast(
        "Waiting for confirmation",
        "The system is verifying the package with the locker sensors.",
      );
    }
  }, [checkNow]);

  // Xử lý sự kiện cảm biến từ phần cứng ESP32 gửi lên qua Socket.IO
  const handleHardwareEvent = useCallback(
    (data: HardwareStatusPayload) => {
      const event = (data.event || "").toUpperCase();
      const doorStatus = (data.doorStatus || "").toUpperCase();
      const hasItem = Boolean(data.hasItem);

      // Bước 2 -> Bước 3: Cánh cửa tủ được kéo mở ra (nam châm rời xa Reed Switch)
      if (
        (event === "DOOR_OPENED" || doorStatus === "OPEN") &&
        activeDraft.hardwareStep <= 2
      ) {
        setHardwareStepBySensor(3, true, hasItem);
      }

      // Bước 3 -> Bước 4: Cảm biến quang IR phát hiện gói hàng trong lòng ngăn tủ
      if (
        (event === "ITEM_DETECTED" || hasItem) &&
        (activeDraft.hardwareStep === 2 || activeDraft.hardwareStep === 3)
      ) {
        setHardwareStepBySensor(4, doorStatus !== "CLOSED", true);
      }

      // Kiện hàng bị nhấc ra ngoài khi cửa vẫn mở (hoàn tác về bước 3)
      if (
        (event === "ITEM_REMOVED" || !hasItem) &&
        activeDraft.hardwareStep === 4 &&
        doorStatus === "OPEN"
      ) {
        setHardwareStepBySensor(3, true, false);
      }

      // Bước 4 hoàn tất: Cánh cửa được đóng kín lại an toàn khi đã có kiện hàng
      const packageConfirmed =
        hasItem ||
        activeDraft.isPackageDetected ||
        activeDraft.hardwareStep >= 4;

      if (
        packageConfirmed &&
        (event === "DOOR_CLOSED" || doorStatus === "CLOSED") &&
        activeDraft.hardwareStep >= 3
      ) {
        // Chỉ cập nhật giao diện; việc hoàn tất do server xác nhận
        setHardwareStepBySensor(4, false, true);
      }
    },
    [
      activeDraft.hardwareStep,
      activeDraft.isPackageDetected,
      setHardwareStepBySensor,
    ],
  );

  // Số ngăn lấy từ kiện server đã giữ chỗ; chỉ dùng ngăn trong bản nháp khi chưa có kiện
  const serverBoxNumber = lastCreatedPackage?.boxNumber;
  const boxLabel = serverBoxNumber
    ? String(serverBoxNumber).padStart(2, "0")
    : activeDraft.selectedLockerCode;

  // Kết nối socket lắng nghe sự kiện trạm tủ thời gian thực
  const { isConnected: isSocketConnected } = useLockerHardwareSocket({
    lockerCode: activeDraft.lockerCode,
    boxNumber: serverBoxNumber ?? activeDraft.selectedLockerCode,
    onHardwareEvent: handleHardwareEvent,
    onDepositResult: handleDepositResult,
    packageId: lastCreatedPackage?._id,
    depositToken,
  });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề */}
      <View className="flex-row items-center justify-between px-4 pb-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.onSurface} />
        </TouchableOpacity>

        {/* Nhấn giữ tiêu đề 3 giây để bật chế độ kiểm thử dự phòng cho đồ án */}
        <TouchableOpacity
          activeOpacity={0.8}
          onLongPress={() => setIsDevMode((prev) => !prev)}
          className="items-center"
        >
          <Text className="text-[17px] font-hanken-bold text-on-surface">
            Smart Locker Interaction
          </Text>
          {isDevMode && (
            <Text className="text-[10px] font-geist-bold text-amber-600 mt-0.5">
              TEST MODE ACTIVE
            </Text>
          )}
        </TouchableOpacity>

        {isDevMode ? (
          <TouchableOpacity
            onPress={() => setIsDevMode(false)}
            className="px-2.5 py-1 bg-amber-100 rounded-md border border-amber-300"
          >
            <Text className="text-[10px] font-geist-bold text-amber-800">
              EXIT TEST
            </Text>
          </TouchableOpacity>
        ) : (
          <View className="w-10" />
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        <IoTInteractionSheet
          lockerCode={boxLabel || "--"}
          currentStep={activeDraft.hardwareStep}
          isDoorOpen={activeDraft.isDoorOpen}
          isPackageDetected={activeDraft.isPackageDetected}
          isSocketConnected={isSocketConnected}
          isDevMode={isDevMode}
          onSimulateNextStep={isDevMode ? simulateHardwareNextStep : undefined}
          onFinish={handleFinishDelivery}
        />
      </ScrollView>
    </View>
  );
}
