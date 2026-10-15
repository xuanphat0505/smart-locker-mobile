import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
  type BarcodeType,
} from "expo-camera";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS } from "@/constants/theme";

export type ScanMode = "BARCODE" | "QR_CODE";

interface CameraScannerOverlayProps {
  onScanSuccess: (data: string, mode: ScanMode, rawType?: string) => void;
  onClose: () => void;
  onManualInputPress: () => void;
  className?: string;
  // Các loại mã được quét; mặc định chỉ QR để các màn hình hiện có không đổi hành vi
  barcodeTypes?: BarcodeType[];
  title?: string;
  hint?: string;
  hintIsError?: boolean;
  manualLabel?: string;
}

const { width, height: screenHeight } = Dimensions.get("window");
const SCAN_FRAME_SIZE = width * 0.76;
const SCAN_FRAME_HEIGHT = SCAN_FRAME_SIZE * 0.9;
const DEFAULT_BARCODE_TYPES: BarcodeType[] = ["qr"];

// Khung ngắm quét mã camera chuẩn phong cách Citibox tích hợp CameraView và hiệu ứng tia laser
export const CameraScannerOverlay: React.FC<CameraScannerOverlayProps> = ({
  onScanSuccess,
  onClose,
  onManualInputPress,
  className = "",
  barcodeTypes = DEFAULT_BARCODE_TYPES,
  title = "QR Code Scan",
  hint = "Hướng camera về phía mã QR trên trạm tủ",
  hintIsError = false,
  manualLabel = "Nhập mã nhận hàng thủ công",
}) => {
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [flashOn, setFlashOn] = useState<boolean>(false);
  const isLockedRef = useRef<boolean>(false);
  const hasRequestedRef = useRef<boolean>(false);

  // Tự động kích hoạt popup xin quyền của hệ điều hành ngay khi mở màn hình
  useEffect(() => {
    if (
      permission &&
      !permission.granted &&
      permission.canAskAgain &&
      !hasRequestedRef.current
    ) {
      hasRequestedRef.current = true;
      requestPermission();
    }
  }, [permission, requestPermission]);

  const laserAnim = useRef(new Animated.Value(0)).current;

  // Hiệu ứng tia quét laser di chuyển lên xuống liên tục trong khung ngắm
  useEffect(() => {
    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: SCAN_FRAME_HEIGHT - 12,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    laserLoop.start();
    return () => laserLoop.stop();
  }, [laserAnim]);

  // Bật hoặc tắt đèn flash máy ảnh
  const toggleFlash = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setFlashOn((prev) => !prev);
  };

  // Tiếp nhận kết quả giải mã mã vạch hoặc mã QR và kích hoạt callback thành công tức thì
  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (isLockedRef.current) return;
    if (!result.data || result.data.trim().length === 0) return;
    isLockedRef.current = true;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
 
    const mode: ScanMode = result.type === "qr" ? "QR_CODE" : "BARCODE";
    onScanSuccess(result.data.trim(), mode, result.type);

    setTimeout(() => {
      isLockedRef.current = false;
    }, 1500);
  };

  // Giao diện khi đang kiểm tra quyền camera
  if (!permission) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-white text-[13px] font-hanken mt-3">
          Đang khởi động camera...
        </Text>
      </View>
    );
  }

  // Chỉ hiển thị giao diện khi người dùng đã từ chối vĩnh viễn không thể mở lại popup
  if (!permission.granted && !permission.canAskAgain) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-8">
        <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
          <Ionicons name="camera-outline" size={32} color={COLORS.primary} />
        </View>
        <Text className="text-[18px] font-hanken-extrabold text-slate-800 text-center mb-2">
          Cần quyền truy cập máy ảnh
        </Text>
        <Text className="text-[13px] font-hanken text-slate-500 text-center leading-5 mb-6">
          Quyền máy ảnh hiện đang bị tắt. Vui lòng mở Cài đặt hệ thống và cho phép ứng dụng truy cập camera để quét mã QR trạm tủ.
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => Linking.openSettings()}
          className="w-full h-12 rounded-full bg-primary items-center justify-center mb-3"
        >
          <Text className="text-[14px] font-hanken-extrabold text-white">
            Mở Cài đặt hệ thống
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onClose}
          className="w-full h-12 rounded-full bg-slate-100 items-center justify-center"
        >
          <Text className="text-[14px] font-geist-bold text-slate-600">
            Quay lại
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className={`flex-1 bg-black ${className}`}>
      {/* Lớp nền camera native khi đã được cấp quyền và màn hình đang active */}
      {permission.granted && isFocused && (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          zoom={0.06}
          enableTorch={flashOn}
          barcodeScannerSettings={{
            barcodeTypes,
          }}
          onBarcodeScanned={isFocused ? handleBarcodeScanned : undefined}
        />
      )}

      {/* Lớp phủ giao diện thao tác người dùng */}
      <View className="flex-1 justify-between py-12 px-6">
        {/* Thanh công cụ trên cùng: Nút quay lại, Tiêu đề QR Code Scan, Nút Flash */}
        <View className="flex-row items-center justify-between w-full">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onClose}
            className="w-10 h-10 rounded-full bg-black/40 justify-center items-center border border-white/20"
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <Text className="text-[17px] font-hanken-extrabold text-white">
            {title}
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={toggleFlash}
            className="w-10 h-10 rounded-full bg-black/40 justify-center items-center border border-white/20"
          >
            <Ionicons
              name={flashOn ? "flash" : "flash-off"}
              size={18}
              color={flashOn ? COLORS.primary : "#FFFFFF"}
            />
          </TouchableOpacity>
        </View>

        {/* Khung ngắm AR với 4 góc xanh Cobalt bo tròn viền mượt */}
        <View className="items-center justify-center">
          <View
            className="rounded-3xl justify-center items-center relative overflow-hidden bg-black/20"
            style={{ width: SCAN_FRAME_SIZE, height: SCAN_FRAME_HEIGHT }}
          >
            {/* 4 góc viền bo cong neon blue theo thiết kế Citibox */}
            <View className="absolute top-0 left-0 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-[#2F69FE] rounded-tl-2xl" />
            <View className="absolute top-0 right-0 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-[#2F69FE] rounded-tr-2xl" />
            <View className="absolute bottom-0 left-0 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-[#2F69FE] rounded-bl-2xl" />
            <View className="absolute bottom-0 right-0 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-[#2F69FE] rounded-br-2xl" />

            {/* Tia laser quét ngang chuyển động */}
            <Animated.View
              style={{
                position: "absolute",
                top: 6,
                left: 12,
                right: 12,
                height: 2.5,
                backgroundColor: "#2F69FE",
                borderRadius: 2,
                shadowColor: "#2F69FE",
                shadowOpacity: 0.9,
                shadowRadius: 6,
                elevation: 6,
                transform: [{ translateY: laserAnim }],
              }}
            />
          </View>
          <Text
            className={`text-[13px] font-hanken mt-3 text-center ${
              hintIsError ? "text-red-300" : "text-white/80"
            }`}
          >
            {hint}
          </Text>
        </View>

        {/* Cụm điều khiển phía dưới: Nút nhập mã thủ công */}
        <View className="w-full items-center">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onManualInputPress}
            className="w-full py-4 rounded-2xl bg-black/50 border border-white/20 items-center justify-center"
          >
            <Text className="text-[14px] font-hanken-extrabold text-white tracking-wide">
              {manualLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
