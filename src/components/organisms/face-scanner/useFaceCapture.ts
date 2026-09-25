import { useState, useRef, useCallback } from "react";
import { View, Animated } from "react-native";
import { CameraView } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import * as Haptics from "expo-haptics";
import { aiApi } from "@/apis/aiApi";
import {
  BORDER_COLOR,
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  OVAL_WIDTH,
  OVAL_HEIGHT,
  ValidationState,
} from "./types";

interface UseFaceCaptureProps {
  onComplete: (faceImageBase64: string) => void | Promise<void>;
  isSubmitting?: boolean;
}

// Hook quản lý toàn bộ vòng đời chụp, cắt và kiểm tra liveness khuôn mặt
export const useFaceCapture = ({
  onComplete,
  isSubmitting = false,
}: UseFaceCaptureProps) => {
  const cameraRef = useRef<CameraView>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [previewBase64, setPreviewBase64] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [validationState, setValidationState] =
    useState<ValidationState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const flashAnim = useRef(new Animated.Value(0)).current;

  const ovalRef = useRef<View>(null);
  const ovalBoundsRef = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>({
    x: (SCREEN_WIDTH - OVAL_WIDTH) / 2,
    y: (SCREEN_HEIGHT - OVAL_HEIGHT) / 2 - 25,
    width: OVAL_WIDTH,
    height: OVAL_HEIGHT,
  });

  // Đo đạc tọa độ chính xác của khung oval trên màn hình thiết bị
  const handleOvalLayout = useCallback(() => {
    ovalRef.current?.measureInWindow((x, y, w, h) => {
      if (w > 0 && h > 0) {
        ovalBoundsRef.current = { x, y, width: w, height: h };
      }
    });
  }, []);

  // Kích hoạt hiệu ứng chớp sáng màn trập khi chụp thành công
  const triggerShutterEffect = useCallback(() => {
    flashAnim.setValue(0.85);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [flashAnim]);

  // Đặt lại toàn bộ trạng thái về chế độ camera trực tiếp để người dùng chụp lại
  const handleRetake = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setPreviewUri(null);
    setPreviewBase64(null);
    setValidationState("idle");
    setErrorMessage(null);
  }, []);

  // Chụp ảnh từ camera, lật ảnh gương và cắt khớp với khung oval
  const handleCaptureFace = useCallback(async () => {
    if (!cameraRef.current || isCapturing || isSubmitting) return;

    try {
      setIsCapturing(true);
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });

      if (!photo?.uri) {
        setIsCapturing(false);
        return;
      }

      triggerShutterEffect();

      const imgW = photo.width || 1080;
      const imgH = photo.height || 1920;

      const scale = Math.max(SCREEN_WIDTH / imgW, SCREEN_HEIGHT / imgH);
      const renderedW = imgW * scale;
      const renderedH = imgH * scale;
      const offsetX = (renderedW - SCREEN_WIDTH) / 2;
      const offsetY = (renderedH - SCREEN_HEIGHT) / 2;

      const bounds = ovalBoundsRef.current;
      const rawOriginX = (bounds.x + offsetX) / scale;
      const rawOriginY = (bounds.y + offsetY) / scale;
      const rawWidth = bounds.width / scale;
      const rawHeight = bounds.height / scale;

      const cropOriginX = Math.max(
        0,
        Math.min(imgW - 10, Math.round(rawOriginX)),
      );
      const cropOriginY = Math.max(
        0,
        Math.min(imgH - 10, Math.round(rawOriginY)),
      );
      const cropWidth = Math.max(
        10,
        Math.min(imgW - cropOriginX, Math.round(rawWidth)),
      );
      const cropHeight = Math.max(
        10,
        Math.min(imgH - cropOriginY, Math.round(rawHeight)),
      );

      const manipulated = await ImageManipulator.manipulateAsync(
        photo.uri,
        [
          { flip: ImageManipulator.FlipType.Horizontal },
          {
            crop: {
              originX: cropOriginX,
              originY: cropOriginY,
              width: cropWidth,
              height: cropHeight,
            },
          },
          { resize: { width: 480 } },
        ],
        {
          compress: 0.78,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );

      if (manipulated?.base64) {
        const base64WithHeader = `data:image/jpeg;base64,${manipulated.base64}`;
        setPreviewUri(manipulated.uri);
        setPreviewBase64(base64WithHeader);
        setValidationState("idle");
        setErrorMessage(null);
      }
    } catch (err) {
      console.warn("Lỗi khi chụp hoặc cắt ảnh khuôn mặt:", err);
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, isSubmitting, triggerShutterEffect]);

  // Kiểm tra tính hợp lệ và độ thật của khuôn mặt thông qua AI trước khi hoàn tất
  const handleConfirmFace = useCallback(async () => {
    if (!previewBase64 || isSubmitting || validationState === "validating")
      return;

    try {
      setValidationState("validating");
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {}

      const result = await aiApi.checkLiveness(previewBase64);

      if (!result.isReal) {
        setValidationState("error");
        setErrorMessage(
          "No valid face detected. Please keep still and retake the photo.",
        );
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } catch {}

        setTimeout(() => {
          setPreviewUri(null);
          setPreviewBase64(null);
          setValidationState("idle");
          setErrorMessage(null);
        }, 2000);
        return;
      }

      setValidationState("success");
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      await onComplete(previewBase64);
    } catch (err) {
      setValidationState("error");
      setErrorMessage(
        "Unable to connect to server for verification. Please check your network and try again.",
      );
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}

      setTimeout(() => {
        setValidationState("idle");
        setErrorMessage(null);
      }, 2500);
    }
  }, [previewBase64, isSubmitting, validationState, onComplete]);

  // Lấy mã màu viền theo trạng thái xác thực
  const ovalBorderColor = !previewUri
    ? BORDER_COLOR.idle
    : (BORDER_COLOR[validationState] ?? BORDER_COLOR.idle);

  return {
    cameraRef,
    ovalRef,
    flashAnim,
    previewUri,
    previewBase64,
    isCapturing,
    validationState,
    errorMessage,
    ovalBorderColor,
    handleOvalLayout,
    handleRetake,
    handleCaptureFace,
    handleConfirmFace,
  };
};
