import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore } from "@/store/useLockerStore";
import { IoTInteractionSheet } from "@/components/organisms";

// Màn hình theo dõi và điều khiển tương tác phần cứng IoT trực tiếp thời gian thực
export default function LockerInteractionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activeDraft, simulateHardwareNextStep, completeCurrentDelivery } =
    useLockerStore();

  // Hoàn tất quá trình gửi hàng và chuyển sang màn hình thành công
  const handleFinishDelivery = () => {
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
  };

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
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text className="text-[17px] font-hanken-bold text-white">
          Tương Tác Khóa Điện Từ
        </Text>
        <View className="w-10" />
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
          onSimulateNextStep={simulateHardwareNextStep}
          onFinish={handleFinishDelivery}
        />
      </ScrollView>
    </View>
  );
}
