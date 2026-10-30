import React, { useEffect } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "@react-navigation/native";
import {
  FacePoseScannerProps,
  useFaceCapture,
  CameraPermissionView,
  ScannerHeader,
  ScannerFrame,
  ScannerBottomBar,
} from "./face-scanner";
import { COLORS } from "@/constants/theme";

export type { FacePoseScannerProps };

// Khung quét khuôn mặt chính diện cho phép người dùng tự chụp và xác thực AI trước khi xác nhận
export const FacePoseScanner: React.FC<FacePoseScannerProps> = ({
  mode,
  onComplete,
  onCancel,
  onSkip,
  isSubmitting = false,
}) => {
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();

  const {
    cameraRef,
    ovalRef,
    flashAnim,
    previewUri,
    isCapturing,
    validationState,
    errorMessage,
    ovalBorderColor,
    handleOvalLayout,
    handleRetake,
    handleCaptureFace,
    handleConfirmFace,
  } = useFaceCapture({
    onComplete,
    isSubmitting,
  });

  // Tự động kích hoạt yêu cầu cấp quyền camera khi màn hình được lấy nét
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission().catch(() => {});
    }
  }, [permission, requestPermission]);

  if (!permission || !permission.granted) {
    return (
      <CameraPermissionView
        permission={permission}
        mode={mode}
        onRequestPermission={requestPermission}
        onCancel={onCancel}
        onSkip={onSkip}
      />
    );
  }

  return (
    <View className="flex-1 bg-slate-950 relative overflow-hidden">
      {/* Khung máy ảnh trực tiếp khi chưa có ảnh xem trước */}
      {isFocused && !previewUri && (
        <CameraView
          ref={cameraRef}
          facing="front"
          mute={true}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      {/* Lớp phủ hiệu ứng chớp sáng màn trập */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: COLORS.onPrimary,
            opacity: flashAnim,
          },
        ]}
      />

      {/* Thanh tiêu đề đỉnh */}
      <ScannerHeader
        mode={mode}
        validationState={validationState}
        hasPreview={!!previewUri}
        onCancel={onCancel}
      />

      {/* Vùng khung oval trung tâm và thông tin hướng dẫn */}
      <ScannerFrame
        ovalRef={ovalRef}
        previewUri={previewUri}
        validationState={validationState}
        errorMessage={errorMessage}
        ovalBorderColor={ovalBorderColor}
        onOvalLayout={handleOvalLayout}
      />

      {/* Cụm điều khiển hành động dưới đáy */}
      <ScannerBottomBar
        previewUri={previewUri}
        isCapturing={isCapturing}
        isSubmitting={isSubmitting}
        validationState={validationState}
        mode={mode}
        onRetake={handleRetake}
        onConfirmFace={handleConfirmFace}
        onCaptureFace={handleCaptureFace}
        onSkip={onSkip}
      />
    </View>
  );
};
