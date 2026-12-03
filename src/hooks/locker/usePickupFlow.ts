import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";

import { useLockerStore } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { useProximity } from "./useProximity";
import { usePickupAnimations } from "./usePickupAnimations";
import { usePickupHardwareEvents } from "./usePickupHardwareEvents";
import { usePickupAutoUnlock } from "./usePickupAutoUnlock";
import { LockerStep, AccessRowStatus } from "@/types/locker.interface";
import {
  getBiometricLockerProtection,
  authenticateWithFingerprint,
} from "@/utils/biometricAuth";
import { getErrorMessage, getErrorStatus } from "@/apis/client";

export interface UsePickupFlowOptions {
  stationCode: string;
  lockerCode: string;
  otpCode: string;
  hasQrProof?: boolean;
  initialQrToken?: string;
  hasPendingFee?: boolean;
  loadingFee?: boolean;
  // Mã bưu kiện đang nhận, dùng để mở màn thông tin bưu kiện khi hoàn tất
  // Tắt toàn bộ quét BLE và tự động mở khóa khi thiếu dữ liệu đơn hàng
  enabled?: boolean;
  onPaymentRequired?: (paymentData: any) => void;
}

// Hook quản lý toàn bộ vòng đời nhận hàng từ dò sóng BLE xác thực mã OTP đến lắng nghe cảm biến tủ
export function usePickupFlow({
  stationCode,
  lockerCode,
  otpCode,
  hasQrProof = false,
  initialQrToken,
  hasPendingFee = false,
  loadingFee = false,
  enabled = true,
  onPaymentRequired,
}: UsePickupFlowOptions) {
  const router = useRouter();
  const hasAutoUnlockedRef = useRef(false);
  const isUnlockingRef = useRef(false);
  const isPaymentPendingRef = useRef(false);
  const qrTokenRef = useRef<string | undefined>(initialQrToken);

  const { verifyOtpAndUnlock, checkStationHealth, fetchMyPackages } = useLockerStore(
    useShallow((state) => ({
      verifyOtpAndUnlock: state.verifyOtpAndUnlock,
      checkStationHealth: state.checkStationHealth,
      fetchMyPackages: state.fetchMyPackages,
    })),
  );

  // Nhận diện hiện diện cự ly gần của người dùng trước trạm tủ qua BLE hoặc mã QR
  const {
    isScanning: isBleScanning,
    isNearby,
    rssi,
    distanceMeters,
    isExpoGo,
    isBleSupported,
    verificationMethod,
    simulateNearbyForTesting: simulateNearbyRaw,
    confirmProximityByQr: confirmProximityByQrHook,
    retryScan,
  } = useProximity({
    stationCode,
    hasQrProof,
    autoScan: enabled,
  });

  // Nút giả lập cự ly chỉ có tác dụng ở bản dev, tránh bị lợi dụng để vượt kiểm tra cự ly ở bản phát hành
  const simulateNearbyForTesting = useCallback(() => {
    if (__DEV__) simulateNearbyRaw();
  }, [simulateNearbyRaw]);

  const [step, setStep] = useState<LockerStep>("idle");
  const stepRef = useRef<LockerStep>(step);
  stepRef.current = step;
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [stationCheck, setStationCheck] = useState<AccessRowStatus>("waiting");
  const [authCheck, setAuthCheck] = useState<AccessRowStatus>("waiting");
  const [actuatorCheck, setActuatorCheck] =
    useState<AccessRowStatus>("waiting");
  const [stationLatency, setStationLatency] = useState<number | null>(null);
  // Số ngăn do server trả về khi mở tủ, dùng khi người dùng nhập PIN thủ công nên chưa biết ngăn từ trước
  const [resolvedBox, setResolvedBox] = useState<string>("");
  // Chỉ true khi tự động mở khóa bị chặn (hủy vân tay) và người dùng phải bấm nút mở tủ thủ công
  const [isManualUnlockRequired, setIsManualUnlockRequired] =
    useState<boolean>(false);

  // Cập nhật trạng thái các bước kiểm tra phần cứng theo tình trạng nợ phí của kiện hàng
  useEffect(() => {
    // Tủ đã mở thì không kéo giao diện ngược về trạng thái chờ
    if (stepRef.current === "unlocked") return;

    if (hasPendingFee) {
      setStep("idle");
      setStationCheck("waiting");
      setAuthCheck("waiting");
      setActuatorCheck("waiting");
      isPaymentPendingRef.current = true;
    } else if (isPaymentPendingRef.current) {
      isPaymentPendingRef.current = false;
      hasAutoUnlockedRef.current = false;
    }
  }, [hasPendingFee]);

  const {
    doorProgress,
    doorRotate,
    doorTranslateX,
    doorOpacity,
    statusSlide,
    statusOpacity,
    ctaTranslate,
    ctaOpacity,
    row1Opacity,
    row1Translate,
    row2Opacity,
    row2Translate,
    row3Opacity,
    row3Translate,
    pulseScale,
    resetUnlockAnimation,
    playUnlockedAnimation,
  } = usePickupAnimations(step);

  // Hoàn tất quá trình lấy hàng: làm mới danh sách bưu kiện rồi quay về trang chủ
  const handleDone = useCallback(() => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);
    fetchMyPackages().catch(() => {});
    router.replace("/(tabs)");
  }, [router, fetchMyPackages]);

  // Gọi API xác thực quyền mở tủ kích hoạt nhả chốt và chạy hoạt ảnh mở cửa ba chiều
  const handleVerifyAndUnlock = useCallback(
    async (overrideToken?: unknown, forceProximity: boolean = false) => {
      if (!enabled || isUnlockingRef.current) return;
      if (hasPendingFee || loadingFee) {
        if (onPaymentRequired && hasPendingFee) {
          onPaymentRequired({});
        }
        return;
      }

      // Handler onPress truyền sự kiện chạm vào tham số đầu tiên, chỉ chấp nhận chuỗi token hợp lệ
      const scannedToken =
        typeof overrideToken === "string" && overrideToken.length > 0
          ? overrideToken
          : undefined;

      isUnlockingRef.current = true;
      setIsManualUnlockRequired(false);

      setStep("verifying");
      setErrorMessage("");
      setStationCheck("checking");
      setAuthCheck("waiting");
      setActuatorCheck("waiting");

      resetUnlockAnimation();

      try {
        // Bằng chứng cự ly chỉ đến từ BLE, mã QR trạm đã quét, hoặc xác nhận cưỡng bức từ luồng quét QR
        const isProximityVerified =
          isNearby || hasQrProof || forceProximity || Boolean(scannedToken);

        if (!isProximityVerified) {
          safeNotification(Haptics.NotificationFeedbackType.Warning,);
          setErrorMessage(
            "Bạn đang ở ngoài bán kính 1-3m của trạm tủ. Vui lòng đến gần trạm tủ hoặc quét mã QR dán trên thân tủ để mở khóa.",
          );
          setStep("error");
          isUnlockingRef.current = false;
          hasAutoUnlockedRef.current = false;
          return;
        }

        // Kiểm tra xác thực vân tay nếu người dùng đã bật bảo vệ mở tủ
        const isBiometricProtected = await getBiometricLockerProtection();
        if (isBiometricProtected) {
          const authenticated = await authenticateWithFingerprint(
            "Quét vân tay để mở ngăn tủ",
          );
          if (!authenticated) {
            safeNotification(Haptics.NotificationFeedbackType.Warning,);
            setStep("idle");
            setStationCheck("waiting");
            setAuthCheck("waiting");
            setActuatorCheck("waiting");
            isUnlockingRef.current = false;
            // Giữ cờ để không tự bật lại hộp thoại vân tay, người dùng phải bấm nút mở tủ
            hasAutoUnlockedRef.current = true;
            setIsManualUnlockRequired(true);
            return;
          }
        }

        if (!otpCode) {
          setStationCheck("failed");
          setAuthCheck("blocked");
          setActuatorCheck("blocked");
          throw new Error("Thiếu mã OTP nhận hàng của đơn này");
        }

        const health = await checkStationHealth(stationCode);
        if (!health.isOnline) {
          setStationCheck("failed");
          setAuthCheck("blocked");
          setActuatorCheck("blocked");
          throw new Error(
            `Trạm tủ ${stationCode} đang ngoại tuyến hoặc không thể kết nối. Vui lòng kiểm tra lại kết nối phần cứng.`,
          );
        }
        if (typeof health.latencySeconds === "number") {
          setStationLatency(health.latencySeconds);
        }

        const tokenToUse = scannedToken || qrTokenRef.current || initialQrToken;
        const res = await verifyOtpAndUnlock(otpCode, stationCode, tokenToUse);
        if (!res) {
          setStationCheck("failed");
          setAuthCheck("blocked");
          setActuatorCheck("blocked");
          throw new Error("Mã OTP không hợp lệ hoặc kiện hàng đã được nhận");
        }

        // Xử lý trường hợp bưu phẩm quá hạn lưu kho cần nộp phí trước khi mở tủ
        if ((res as any).requiresPayment) {
          setStep("idle");
          setStationCheck("waiting");
          setAuthCheck("waiting");
          setActuatorCheck("waiting");
          isUnlockingRef.current = false;
          hasAutoUnlockedRef.current = true;
          isPaymentPendingRef.current = true;

          safeNotification(Haptics.NotificationFeedbackType.Warning,);

          if (onPaymentRequired) {
            onPaymentRequired(res);
          }
          return;
        }

        // Ba bước phần cứng chỉ chuyển sang đạt khi cảm biến tủ báo về qua socket, API thành công chưa đủ để kết luận
        isPaymentPendingRef.current = false;
        if ("lockerCode" in res && res.lockerCode) {
          setResolvedBox(String(res.lockerCode));
        }

        safeNotification(Haptics.NotificationFeedbackType.Success,);

        playUnlockedAnimation(() => setStep("unlocked"));
      } catch (err) {
        isUnlockingRef.current = false;
        hasAutoUnlockedRef.current = false;

        safeNotification(Haptics.NotificationFeedbackType.Error,);

        // Máy chủ trả 429 khi nhập sai quá nhiều lần nên báo người dùng chờ rồi thử lại
        const msg =
          getErrorStatus(err) === 429
            ? "Bạn đã thử quá nhiều lần. Vui lòng chờ một lúc rồi thử lại."
            : getErrorMessage(err, "Mã OTP không hợp lệ hoặc kiện hàng đã được nhận");
        setErrorMessage(msg);
        setStep("error");
      }
    },
    [
      enabled,
      isNearby,
      hasQrProof,
      otpCode,
      stationCode,
      initialQrToken,
      hasPendingFee,
      loadingFee,
      onPaymentRequired,
      checkStationHealth,
      verifyOtpAndUnlock,
      playUnlockedAnimation,
      resetUnlockAnimation,
    ],
  );

  // Đặt lại cờ tự động mở khóa sau khi hoàn tất thanh toán; bỏ qua nếu không đang chờ thanh toán hoặc đang mở dở
  const resetUnlock = useCallback(() => {
    if (isUnlockingRef.current || !isPaymentPendingRef.current) return;
    hasAutoUnlockedRef.current = false;
    isPaymentPendingRef.current = false;
  }, []);

  // Xác nhận cự ly gần và tiến hành mở khóa khi quét thành công mã QR tại chỗ
  const confirmProximityByQr = useCallback(
    (token?: string) => {
      if (token) {
        qrTokenRef.current = token;
      }
      confirmProximityByQrHook();
      isPaymentPendingRef.current = false;
      hasAutoUnlockedRef.current = false;
      if (!hasPendingFee && !loadingFee) {
        handleVerifyAndUnlock(token, true);
      }
    },
    [confirmProximityByQrHook, handleVerifyAndUnlock, hasPendingFee, loadingFee],
  );

  usePickupAutoUnlock({
    enabled,
    isNearby,
    hasQrProof,
    hasPendingFee,
    loadingFee,
    step,
    hasAutoUnlockedRef,
    isPaymentPendingRef,
    onAutoUnlock: handleVerifyAndUnlock,
  });

  usePickupHardwareEvents({
    stationCode,
    lockerCode: lockerCode || resolvedBox,
    step,
    hasPendingFee,
    setStationCheck,
    setAuthCheck,
    setActuatorCheck,
  });

  const isUnlocked = step === "unlocked";
  const isError = step === "error";

  return {
    step,
    isUnlocked,
    isError,
    isManualUnlockRequired,
    errorMessage,
    stationCheck,
    authCheck,
    actuatorCheck,
    stationLatency,
    isBleScanning,
    isNearby,
    rssi,
    distanceMeters,
    isExpoGo,
    isBleSupported,
    verificationMethod,
    simulateNearbyForTesting,
    confirmProximityByQr,
    resetUnlock,
    retryScan,
    handleVerifyAndUnlock,
    handleDone,
    doorProgress,
    doorRotate,
    doorTranslateX,
    doorOpacity,
    statusSlide,
    statusOpacity,
    ctaTranslate,
    ctaOpacity,
    row1Opacity,
    row1Translate,
    row2Opacity,
    row2Translate,
    row3Opacity,
    row3Translate,
    pulseScale,
  };
}
