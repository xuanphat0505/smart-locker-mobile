import React, { useState } from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS } from "@/constants/theme";

export type ScanMode = "BARCODE" | "QR_CODE";

interface CameraScannerOverlayProps {
  onScanSuccess: (data: string, mode: ScanMode) => void;
  onClose: () => void;
  onManualInputPress: () => void;
  className?: string;
}

const { width } = Dimensions.get("window");
const SCAN_FRAME_SIZE = width * 0.76;

// Khung ngắm quét mã camera chuẩn phong cách Citibox với viền góc xanh cobalt và nút nhập thủ công
export const CameraScannerOverlay: React.FC<CameraScannerOverlayProps> = ({
  onClose,
  onManualInputPress,
  className = "",
}) => {
  const [flashOn, setFlashOn] = useState<boolean>(false);

  // Bật hoặc tắt đèn flash máy ảnh
  const toggleFlash = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setFlashOn((prev) => !prev);
  };

  return (
    <View
      className={`flex-1 bg-black/90 justify-between py-12 px-6 ${className}`}
    >
      {/* Thanh công cụ trên cùng: Nút quay lại, Tiêu đề QR Code Scan, Nút Flash */}
      <View className="flex-row items-center justify-between w-full">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onClose}
          className="w-10 h-10 rounded-full bg-white/10 justify-center items-center border border-white/15"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-white">
          QR Code Scan
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={toggleFlash}
          className="w-10 h-10 rounded-full bg-white/10 justify-center items-center border border-white/15"
        >
          <Ionicons
            name={flashOn ? "flash" : "flash-off"}
            size={18}
            color={flashOn ? COLORS.primary : "#FFFFFF"}
          />
        </TouchableOpacity>
      </View>

      {/* Dòng hướng dẫn người dùng */}
      <View className="items-center px-4">
        <Text className="text-[14px] font-hanken text-slate-300 text-center leading-5">
          Scan the QR code on the locker{"\n"}or enter the code manually
        </Text>
      </View>

      {/* Khung ngắm AR với 4 góc xanh Cobalt bo tròn viền mượt */}
      <View className="items-center justify-center">
        <View
          className="rounded-3xl justify-center items-center relative overflow-hidden bg-black/40"
          style={{ width: SCAN_FRAME_SIZE, height: SCAN_FRAME_SIZE * 0.9 }}
        >
          {/* 4 góc viền bo cong neon blue theo thiết kế Citibox */}
          <View className="absolute top-0 left-0 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-[#2F69FE] rounded-tl-2xl" />
          <View className="absolute top-0 right-0 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-[#2F69FE] rounded-tr-2xl" />
          <View className="absolute bottom-0 left-0 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-[#2F69FE] rounded-bl-2xl" />
          <View className="absolute bottom-0 right-0 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-[#2F69FE] rounded-br-2xl" />

          {/* Tia laser quét ngang chuyển động */}
          <View className="w-[92%] h-[2.5px] bg-[#2F69FE] shadow-lg shadow-blue-500 rounded-full" />
        </View>
      </View>

      {/* Cụm điều khiển phía dưới: Nút chuyển chế độ và Nút nhập mã thủ công */}
      <View className="w-full items-center">
        {/* Nút tròn nhỏ chuyển đổi chế độ quét */}
        <TouchableOpacity
          activeOpacity={0.8}
          className="w-12 h-12 rounded-full bg-white/10 items-center justify-center mb-5 border border-white/15"
        >
          <Ionicons name="scan-outline" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Nút nhập mã thủ công dạng pill mờ kính mờ */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onManualInputPress}
          className="w-full py-4 rounded-2xl bg-white/10 border border-white/15 items-center justify-center"
        >
          <Text className="text-[14px] font-hanken-extrabold text-white tracking-wide">
            Enter Code Manually
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
