import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import { GlowButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";

// Màn hình quét mã QR trạm tủ nhận hàng dành cho Cư Dân
export default function ResidentScanScreen() {
  const router = useRouter();
  const [manualModalVisible, setManualModalVisible] = useState(false);
  const [manualOtp, setManualOtp] = useState("");

  // Xử lý khi quét mã QR trạm tủ hoặc mã nhận hàng thành công
  const handleScanSuccess = (data: string, _mode: ScanMode) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    const isOtp = /^\d{6}$/.test(data.trim());
    const stationCode = data.startsWith("LK-") ? data.trim() : "LK-S101-01";
    const otp = isOtp ? data.trim() : "849201";

    router.push({
      pathname: "/locker/pickup",
      params: { id: "shp-01", otp, locker: "04", stationCode },
    });
  };

  // Xác nhận mã OTP nhận hàng nhập thủ công
  const handleConfirmManualOtp = () => {
    if (!manualOtp.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập mã OTP nhận hàng.");
      return;
    }
    setManualModalVisible(false);
    handleScanSuccess(manualOtp.trim(), "QR_CODE");
  };

  return (
    <View className="flex-1 bg-black">
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={() => router.back()}
        onManualInputPress={() => setManualModalVisible(true)}
      />

      {/* Modal nhập mã OTP nhận hàng thủ công */}
      <Modal
        visible={manualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManualModalVisible(false)}
      >
        <View className="flex-1 bg-black/75 justify-center items-center p-5">
          <View className="bg-surface rounded-xl p-5.5 w-full max-w-[380px] border border-outline">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[17px] font-hanken-bold text-white">
                Nhập Mã OTP Nhận Hàng
              </Text>
              <TouchableOpacity
                onPress={() => setManualModalVisible(false)}
                className="p-1"
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={COLORS.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>

            <Text className="text-[13px] font-hanken text-on-surface-variant leading-[18px] mb-4">
              Nhập mã OTP 6 chữ số nhận được trong thông báo để mở tủ
            </Text>

            <TextInput
              value={manualOtp}
              onChangeText={setManualOtp}
              placeholder="Nhập mã OTP (VD: 849201)..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="bg-surface-elevated rounded-md px-4 py-3.5 text-[18px] font-geist-semibold text-primary text-center tracking-[4px] border border-outline mb-3.5"
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
              cursorColor={COLORS.primary}
            />

            {/* Nút bấm gợi ý mã OTP kiểm thử */}
            <View className="mb-5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1.5">
                Gợi ý mã kiểm thử:
              </Text>
              <TouchableOpacity
                onPress={() => setManualOtp("849201")}
                className="bg-surface-elevated px-2.5 py-1.5 rounded-sm border border-outline self-start"
              >
                <Text className="text-[11px] font-geist text-primary">
                  849201 (Ngăn #04)
                </Text>
              </TouchableOpacity>
            </View>

            <View className="w-full">
              <GlowButton
                title="MỞ TỦ NHẬN HÀNG"
                onPress={handleConfirmManualOtp}
                variant="primary"
                size="md"
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
