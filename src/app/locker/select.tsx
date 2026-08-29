import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore, LockerSize } from "@/store/useLockerStore";
import { LockerGrid2D } from "@/components/organisms/LockerGrid2D";
import { PackageSizePicker } from "@/components/molecules";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình chọn ngăn tủ 2D và chỉ định kích thước gói hàng dành cho Shipper
export default function SelectLockerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    lockers,
    activeDraft,
    selectLocker,
    setPackageSize,
    setHardwareStep,
  } = useLockerStore();

  // Xác nhận ngăn tủ và chuyển sang màn hình mở khóa IoT
  const handleConfirmLocker = () => {
    if (!activeDraft.selectedLockerCode) {
      Alert.alert(
        "Chưa chọn ngăn",
        "Vui lòng chọn một ngăn tủ còn trống trên sơ đồ.",
      );
      return;
    }
    // Đặt bước đầu tiên: Kích hoạt mở khóa Solenoid
    setHardwareStep(1);
    router.push("/locker/interaction");
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề đỉnh */}
      <View className="flex-row items-center justify-between px-4 pb-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text className="text-[17px] font-hanken-bold text-white">
          Chọn Ngăn Tủ Gửi Hàng
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
      >
        {/* Thẻ thông tin bưu phẩm và người nhận */}
        <View
          className="bg-surface rounded-xl p-4 border border-outline mb-5"
          style={SHADOW.card}
        >
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-[11px] font-geist-semibold text-on-surface-variant tracking-[0.5px]">
              THÔNG TIN BƯU PHẨM
            </Text>
            <View className="bg-primary/15 px-2 py-0.5 rounded-sm">
              <Text className="text-[11px] font-geist-semibold text-primary">
                {activeDraft.trackingId}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <View className="w-11 h-11 rounded-full bg-surface-elevated justify-center items-center mr-3 border border-outline">
              <Ionicons name="person" size={20} color={COLORS.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-[16px] font-hanken-bold text-white mb-0.5">
                {activeDraft.receiverName}
              </Text>
              <Text className="text-[13px] font-hanken text-on-surface-variant mb-0.5">
                {activeDraft.apartment}
              </Text>
              <Text className="text-[11px] font-geist text-on-surface-subtle">
                {activeDraft.carrier} • SĐT: {activeDraft.receiverPhone}
              </Text>
            </View>
          </View>
        </View>

        {/* Bộ chọn kích thước gói hàng */}
        <Text className="text-[15px] font-hanken-bold text-white mb-3">
          1. Chọn Kích Thước Bưu Phẩm
        </Text>
        <PackageSizePicker
          selectedSize={activeDraft.packageSize}
          onSelectSize={(size: LockerSize) => setPackageSize(size)}
          className="mb-5"
        />

        {/* Sơ đồ bàn cờ ngăn tủ 2D */}
        <Text className="text-[15px] font-hanken-bold text-white mb-3">
          2. Chọn Vị Trí Ngăn Tủ
        </Text>
        <LockerGrid2D
          lockers={lockers}
          selectedCode={activeDraft.selectedLockerCode}
          onSelectLocker={(code: string) => selectLocker(code)}
          locationName="Green Park Residence — Trạm Tòa A"
        />
      </ScrollView>

      {/* Thanh nút cố định dưới đáy */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-surface px-5 pt-3 border-t border-outline"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <GlowButton
          title={`GÁN TỦ #${activeDraft.selectedLockerCode || "--"} & MỞ KHÓA`}
          onPress={handleConfirmLocker}
          variant="primary"
          size="lg"
          rightIcon={<Ionicons name="lock-open" size={20} color="#FFFFFF" />}
        />
      </View>
    </View>
  );
}
