import React, { useState, useCallback, useRef, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore } from "@/store/useLockerStore";
import { IoTInteractionSheet } from "@/components/organisms";
import { COLORS } from "@/constants/theme";
import {
  useLockerHardwareSocket,
  HardwareStatusPayload,
} from "@/hooks/useLockerHardwareSocket";

// Màn hình theo dõi và điều khiển tương tác phần cứng IoT trực tiếp thời gian thực
export default function LockerInteractionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const autoFinishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isDevMode, setIsDevMode] = useState(false);

  const {
    activeDraft,
    simulateHardwareNextStep,
    completeCurrentDelivery,
    setHardwareStepBySensor,
  } = useLockerStore();

  // Dọn dẹp timer khi rời màn hình
  useEffect(() => {
    return () => {
      if (autoFinishTimerRef.current) {
        clearTimeout(autoFinishTimerRef.current);
      }
    };
  }, []);

  // Hoàn tất quá trình gửi hàng và chuyển sang màn hình thành công
  const handleFinishDelivery = useCallback(() => {
    if (autoFinishTimerRef.current) {
      clearTimeout(autoFinishTimerRef.current);
      autoFinishTimerRef.current = null;
    }
    const newShipment = completeCurrentDelivery();
    router.replace({
      pathname: "/locker/success",
      params: {
        trackingCode: newShipment.trackingCode,
        lockerCode: newShipment.lockerCode,
        otpCode: newShipment.otpCode,
        mode: "SHIPPER",
      },
    });
  }, [completeCurrentDelivery, router]);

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
        if (autoFinishTimerRef.current) {
          clearTimeout(autoFinishTimerRef.current);
          autoFinishTimerRef.current = null;
        }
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
        setHardwareStepBySensor(4, false, true);

        // Tự động chuyển hướng sang màn hình thành công sau 1.5 giây
        if (!autoFinishTimerRef.current) {
          autoFinishTimerRef.current = setTimeout(() => {
            handleFinishDelivery();
          }, 1500);
        }
      }
    },
    [
      activeDraft.hardwareStep,
      activeDraft.isPackageDetected,
      setHardwareStepBySensor,
      handleFinishDelivery,
    ],
  );

  // Kết nối socket lắng nghe sự kiện trạm tủ thời gian thực
  const { isConnected: isSocketConnected } = useLockerHardwareSocket({
    lockerCode: activeDraft.lockerCode || "LK-S101-01",
    boxNumber: activeDraft.selectedLockerCode,
    onHardwareEvent: handleHardwareEvent,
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
          lockerCode={activeDraft.selectedLockerCode || "04"}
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
