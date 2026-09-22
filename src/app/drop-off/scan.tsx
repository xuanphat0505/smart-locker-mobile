import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLockerStore } from "@/store/useLockerStore";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import { GlowButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";

// Màn hình Quét Mã Trạm Tủ độc lập dành cho Tài Xế Shipper (Guest Drop-off)
export default function ShipperScanLockerScreen() {
  const router = useRouter();
  const { updateDraft, fetchLockerByCode, fetchLockerBoxes } = useLockerStore();

  const [manualModalVisible, setManualModalVisible] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const hasNavigatedRef = useRef(false);

  // Khôi phục trạng thái sẵn sàng quét khi người dùng quay lại màn hình này
  useFocusEffect(
    useCallback(() => {
      hasNavigatedRef.current = false;
      setIsProcessing(false);
    }, [])
  );

  // Xử lý khi quét mã QR trạm tủ thành công
  const handleScanSuccess = async (rawData: string, _mode: ScanMode) => {
    if (hasNavigatedRef.current || isProcessing) return;
    hasNavigatedRef.current = true;
    setIsProcessing(true);

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    const trimmed = rawData.trim();
    let stationCode = "";

    if (trimmed.includes(":")) {
      const parts = trimmed.split(":");
      stationCode = parts[0].trim().toUpperCase();
    } else if (trimmed.startsWith("smartlocker://")) {
      try {
        const url = new URL(trimmed);
        const pathParts = url.pathname.replace(/^\//, "").split("/");
        stationCode = pathParts[pathParts.length - 1]?.toUpperCase() || "";
      } catch {
        stationCode = trimmed.toUpperCase();
      }
    } else {
      stationCode = trimmed.toUpperCase();
    }

    const locker = await fetchLockerByCode(stationCode);

    if (!locker) {
      showErrorToast(
        "Không tìm thấy trạm tủ",
        `Không tồn tại trạm tủ với mã "${stationCode}" trong hệ thống`,
      );
      hasNavigatedRef.current = false;
      setIsProcessing(false);
      return;
    }

    await fetchLockerBoxes(stationCode);
    updateDraft({
      lockerCode: stationCode,
      carrier: "Shopee Xpress",
    });

    showSuccessToast(
      "Nhận diện trạm tủ thành công",
      `${locker.name} (${locker.code})`,
    );

    // Chuyển trang và giữ nguyên cờ hasNavigatedRef để chống quét lặp trong quá trình chuyển động
    router.push("/locker/select");
  };

  // Xác nhận mã tủ nhập thủ công
  const handleConfirmManualCode = () => {
    if (!manualCode.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập mã trạm tủ.");
      return;
    }
    setManualModalVisible(false);
    handleScanSuccess(manualCode.trim(), "QR_CODE");
  };

  // Đóng màn hình quét và quay lại màn hình Đăng Nhập
  const handleClose = () => {
    router.back();
  };

  return (
    <View className="flex-1 bg-black">
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={handleClose}
        onManualInputPress={() => setManualModalVisible(true)}
      />

      {/* Modal nhập mã trạm tủ thủ công */}
      <Modal
        visible={manualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManualModalVisible(false)}
      >
        <View className="flex-1 bg-black/80 justify-center items-center p-5">
          <View className="bg-surface rounded-xl p-5 w-full max-w-[380px] border border-outline">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[17px] font-hanken-bold text-on-surface">
                Nhập Mã Trạm Tủ Thủ Công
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
              Nhập mã định danh in dưới tem QR trên thân tủ (VD: LK-S101-01)
            </Text>

            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="Ví dụ: LK-S101-01..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="bg-slate-50 rounded-md px-4 py-3.5 text-[15px] font-geist-semibold text-on-surface border border-slate-200 mb-3.5"
              autoCapitalize="characters"
              autoFocus
              cursorColor={COLORS.primary}
            />

            {/* Các nút bấm gợi ý mã trạm tủ mẫu */}
            <View className="mb-5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1.5">
                Trạm tủ mẫu tại tòa nhà:
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setManualCode("LK-S101-01")}
                  className="bg-blue-50 px-2.5 py-1.5 rounded-md border border-blue-200"
                >
                  <Text className="text-[11px] font-geist-semibold text-primary">
                    LK-S101-01 (Tòa S1.01)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setManualCode("LK-TECCO-01")}
                  className="bg-blue-50 px-2.5 py-1.5 rounded-md border border-blue-200"
                >
                  <Text className="text-[11px] font-geist-semibold text-primary">
                    LK-TECCO-01
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="w-full">
              <GlowButton
                title="XÁC NHẬN MÃ TỦ"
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
