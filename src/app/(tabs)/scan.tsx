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
import { useAuthStore } from "@/store/useAuthStore";
import { useLockerStore } from "@/store/useLockerStore";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import { GlowButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";

// Màn hình quét mã Camera tích hợp chế độ kép Barcode vận đơn và QR Code mặt tủ
export default function ScanScreen() {
  const router = useRouter();
  const { currentRole } = useAuthStore();
  const { updateDraft } = useLockerStore();

  const [manualModalVisible, setManualModalVisible] = useState(false);
  const [manualCode, setManualCode] = useState("");

  // Xử lý khi quét mã thành công
  const handleScanSuccess = (data: string, mode: ScanMode) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    if (currentRole === "SHIPPER") {
      updateDraft({
        trackingId: data || "PKG-2026-00124",
        carrier: mode === "BARCODE" ? "Shopee Xpress" : "Fast Logistics",
      });
      router.push("/locker/select");
    } else {
      router.push({
        pathname: "/locker/pickup",
        params: { id: "shp-01", otp: "849201", locker: "04" },
      });
    }
  };

  // Xác nhận mã nhập thủ công
  const handleConfirmManualCode = () => {
    if (!manualCode.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập mã vận đơn.");
      return;
    }
    setManualModalVisible(false);
    handleScanSuccess(manualCode.trim(), "BARCODE");
  };

  return (
    <View className="flex-1 bg-black">
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={() => router.back()}
        onManualInputPress={() => setManualModalVisible(true)}
      />

      {/* Modal nhập mã vận đơn thủ công */}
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
                Nhập Mã Vận Đơn Thủ Công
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
              Nhập chính xác dãy ký tự trên phiếu giao hàng (VD: PKG-2026-00124)
            </Text>

            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="Nhập mã vận đơn..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="bg-surface-elevated rounded-md px-4 py-3.5 text-[15px] font-geist-semibold text-white border border-outline mb-3.5"
              autoCapitalize="characters"
              autoFocus
              cursorColor={COLORS.primary}
            />

            {/* Các nút bấm mô phỏng quét nhanh cho demo */}
            <View className="mb-5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1.5">
                Gợi ý mã kiểm thử:
              </Text>
              <TouchableOpacity
                onPress={() => setManualCode("PKG-2026-00124")}
                className="bg-surface-elevated px-2.5 py-1.5 rounded-sm border border-outline self-start"
              >
                <Text className="text-[11px] font-geist text-primary">
                  PKG-2026-00124 (Sarah Jenkins)
                </Text>
              </TouchableOpacity>
            </View>

            <View className="w-full">
              <GlowButton
                title="XÁC NHẬN MÃ"
                onPress={handleConfirmManualCode}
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
