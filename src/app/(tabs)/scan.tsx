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
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình quét mã QR trạm tủ nhận hàng dành cho Cư Dân theo chuẩn phong cách Citibox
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
      params: { id: "shp-01", otp, locker: "04", stationCode, hasQrProof: "true" },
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
      {/* Lớp phủ camera scanner phong cách Citibox */}
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={() => router.back()}
        onManualInputPress={() => setManualModalVisible(true)}
      />

      {/* Modal nhập mã OTP nhận hàng thủ công với phong cách thẻ trắng hiện đại */}
      <Modal
        visible={manualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManualModalVisible(false)}
      >
        <View className="flex-1 bg-black/70 justify-center items-center p-5">
          <View
            className="bg-white rounded-[28px] p-6 w-full max-w-[380px] border border-slate-100 shadow-2xl"
            style={SHADOW.cardHover}
          >
            {/* Header modal: Tiêu đề và nút đóng */}
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[18px] font-hanken-extrabold text-slate-900">
                Nhập Mã OTP Nhận Hàng
              </Text>
              <TouchableOpacity
                onPress={() => setManualModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
              >
                <Ionicons
                  name="close"
                  size={18}
                  color="#475569"
                />
              </TouchableOpacity>
            </View>

            <Text className="text-[13px] font-hanken text-slate-500 leading-5 mb-4">
              Nhập mã số gồm 6 chữ số nhận được trong thông báo để mở khóa ngăn tủ.
            </Text>

            {/* Ô nhập mã OTP */}
            <TextInput
              value={manualOtp}
              onChangeText={setManualOtp}
              placeholder="849201"
              placeholderTextColor="#94A3B8"
              className="bg-slate-50 rounded-2xl px-4 py-4 text-[22px] font-geist-bold text-primary text-center tracking-[6px] border border-slate-200 mb-4"
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
              cursorColor={COLORS.primary}
            />

            {/* Gợi ý mã kiểm thử */}
            <View className="mb-5">
              <Text className="text-[11px] font-hanken text-slate-400 mb-1.5">
                Mã kiểm thử nhanh:
              </Text>
              <TouchableOpacity
                onPress={() => setManualOtp("849201")}
                className="bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 self-start"
              >
                <Text className="text-[11px] font-geist-bold text-primary">
                  849201 (Ngăn #04)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Nút hành động xác nhận mở tủ */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleConfirmManualOtp}
              className="w-full bg-primary py-4 rounded-full items-center justify-center shadow-md"
              style={SHADOW.tactile}
            >
              <Text className="text-[14px] font-hanken-extrabold text-white tracking-wider uppercase">
                Mở Tủ Nhận Hàng
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
