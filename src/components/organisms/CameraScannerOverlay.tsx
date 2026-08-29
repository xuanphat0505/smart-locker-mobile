import React, { useState } from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "@/constants/theme";

export type ScanMode = "BARCODE" | "QR_CODE";

interface CameraScannerOverlayProps {
  onScanSuccess: (data: string, mode: ScanMode) => void;
  onClose: () => void;
  onManualInputPress: () => void;
  className?: string;
}

const { width } = Dimensions.get("window");
const SCAN_FRAME_SIZE = width * 0.72;

// Khung ngắm quét camera AR chuyên dụng cho mã vận đơn bưu phẩm và mã QR trạm tủ
export const CameraScannerOverlay: React.FC<CameraScannerOverlayProps> = ({
  onClose,
  onManualInputPress,
  className = "",
}) => {
  const [mode, setMode] = useState<ScanMode>("BARCODE");
  const [flashOn, setFlashOn] = useState<boolean>(false);

  const handleModeChange = (newMode: ScanMode) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setMode(newMode);
  };

  const toggleFlash = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setFlashOn((prev) => !prev);
  };

  return (
    <View
      className={`flex-1 bg-black/85 justify-between py-12 px-5 ${className}`}
    >
      {/* Thanh công cụ đỉnh: Đóng, Tiêu đề, Đèn Flash */}
      <View className="flex-row items-center justify-between w-full">
        <TouchableOpacity
          onPress={onClose}
          className="w-11 h-11 rounded-full bg-[#14161B]/80 justify-center items-center border border-outline"
        >
          <Ionicons name="close" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <Text className="text-[16px] font-hanken-bold text-white">
          {mode === "BARCODE" ? "Quét Mã Vận Đơn" : "Quét Mã QR Trạm Tủ"}
        </Text>

        <TouchableOpacity
          onPress={toggleFlash}
          className="w-11 h-11 rounded-full bg-[#14161B]/80 justify-center items-center border border-outline"
        >
          <Ionicons
            name={flashOn ? "flash" : "flash-off"}
            size={20}
            color={flashOn ? COLORS.primary : "#FFFFFF"}
          />
        </TouchableOpacity>
      </View>

      {/* Bộ chuyển đổi chế độ quét */}
      <View className="flex-row self-center bg-surface-elevated rounded-full p-1 border border-outline">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleModeChange("BARCODE")}
          className={`flex-row items-center px-4 py-2 rounded-full ${
            mode === "BARCODE" ? "bg-primary" : ""
          }`}
        >
          <Ionicons
            name="barcode-outline"
            size={16}
            color={mode === "BARCODE" ? "#FFFFFF" : COLORS.onSurfaceVariant}
            className="mr-1.5"
          />
          <Text
            className={`text-[13px] font-hanken-bold ml-1.5 ${
              mode === "BARCODE" ? "text-white" : "text-on-surface-variant"
            }`}
          >
            Mã Vận Đơn
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleModeChange("QR_CODE")}
          className={`flex-row items-center px-4 py-2 rounded-full ${
            mode === "QR_CODE" ? "bg-primary" : ""
          }`}
        >
          <Ionicons
            name="qr-code-outline"
            size={16}
            color={mode === "QR_CODE" ? "#FFFFFF" : COLORS.onSurfaceVariant}
            className="mr-1.5"
          />
          <Text
            className={`text-[13px] font-hanken-bold ml-1.5 ${
              mode === "QR_CODE" ? "text-white" : "text-on-surface-variant"
            }`}
          >
            QR Mặt Tủ
          </Text>
        </TouchableOpacity>
      </View>

      {/* Khung ngắm AR với 4 góc Neon Orange phát sáng */}
      <View className="items-center justify-center">
        <View
          className="rounded-lg justify-center items-center bg-white/[0.03] relative"
          style={[
            { width: SCAN_FRAME_SIZE, height: SCAN_FRAME_SIZE * 0.75 },
            SHADOW.glowOrange,
          ]}
        >
          {/* Góc trên trái */}
          <View className="absolute top-0 left-0 w-6 h-6 border-t-[3.5px] border-l-[3.5px] border-primary rounded-tl-md" />
          {/* Góc trên phải */}
          <View className="absolute top-0 right-0 w-6 h-6 border-t-[3.5px] border-r-[3.5px] border-primary rounded-tr-md" />
          {/* Góc dưới trái */}
          <View className="absolute bottom-0 left-0 w-6 h-6 border-b-[3.5px] border-l-[3.5px] border-primary rounded-bl-md" />
          {/* Góc dưới phải */}
          <View className="absolute bottom-0 right-0 w-6 h-6 border-b-[3.5px] border-r-[3.5px] border-primary rounded-br-md" />

          {/* Tia laser quét ngang */}
          <View className="w-[90%] h-0.5 bg-primary shadow-sm shadow-primary" />
        </View>

        <Text className="text-[13px] font-hanken text-[#CBD5E1] text-center mt-5 px-5 leading-[18px]">
          {mode === "BARCODE"
            ? "Căn chỉnh mã vạch trên bưu phẩm vào giữa khung ngắm"
            : "Căn chỉnh mã QR dán trên bảng điều khiển tủ"}
        </Text>
      </View>

      {/* Nút nhập mã thủ công dự phòng */}
      <View className="w-full items-center">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onManualInputPress}
          className="flex-row items-center justify-center bg-surface-elevated rounded-lg py-3.5 px-6 border border-outline w-full"
        >
          <Ionicons
            name="keypad-outline"
            size={18}
            color="#FFFFFF"
            className="mr-2"
          />
          <Text className="text-[14px] font-hanken-bold text-white ml-2">
            Nhập mã vận đơn thủ công
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
