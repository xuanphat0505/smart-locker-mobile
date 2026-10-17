import { useState, useRef, useEffect, useCallback } from "react";
import { Animated, Easing } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { useLockerStore } from "@/store/useLockerStore";
import {
  useLockerHardwareSocket,
  HardwareStatusPayload,
} from "@/hooks/useLockerHardwareSocket";
import { useProximity } from "@/hooks/useProximity";
import { LockerStep, AccessRowStatus } from "@/types/locker.interface";
import {
  getBiometricLockerProtection,
  authenticateWithFingerprint,
} from "@/utils/biometricAuth";

export interface UsePickupFlowOptions {
  stationCode: string;
  lockerCode: string;
  otpCode: string;
  hasQrProof?: boolean;
  initialQrToken?: string;
  hasPendingFee?: boolean;
  loadingFee?: boolean;
  // Mã bưu kiện đang nhận, dùng để mở màn thông tin bưu kiện khi hoàn tất
  packageId?: string;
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
  packageId,
  enabled = true,
  onPaymentRequired,
}: UsePickupFlowOptions) {
  const router = useRouter();
  const autoFinishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasAutoUnlockedRef = useRef(false);
  const isUnlockingRef = useRef(false);
  const isPaymentPendingRef = useRef(false);
  const qrTokenRef = useRef<string | undefined>(initialQrToken);

  const { verifyOtpAndUnlock, checkStationHealth, fetchMyPackages } =
    useLockerStore();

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

  const doorProgress = useRef(new Animated.Value(0)).current;
  const statusSlide = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(1)).current;
  const ctaTranslate = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  const row1Opacity = useRef(new Animated.Value(0)).current;
  const row1Translate = useRef(new Animated.Value(8)).current;
  const row2Opacity = useRef(new Animated.Value(0)).current;
  const row2Translate = useRef(new Animated.Value(8)).current;
  const row3Opacity = useRef(new Animated.Value(0)).current;
  const row3Translate = useRef(new Animated.Value(8)).current;

  const pulseScale = useRef(new Animated.Value(1)).current;

  // Dọn bộ đếm tự thoát khi màn hình bị hủy để không điều hướng sau khi đã rời trang
  useEffect(() => {
    return () => {
      if (autoFinishTimerRef.current) {
        clearTimeout(autoFinishTimerRef.current);
        autoFinishTimerRef.current = null;
      }
    };
  }, []);

  // Khởi tạo hoạt ảnh trượt xuất hiện lần lượt cho ba bước kiểm tra phần cứng
  useEffect(() => {
    const staggerRow = (
      opacity: Animated.Value,
      translate: Animated.Value,
      delay: number,
    ) =>
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translate, {
          toValue: 0,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]);

    Animated.parallel([
      staggerRow(row1Opacity, row1Translate, 120),
      staggerRow(row2Opacity, row2Translate, 230),
      staggerRow(row3Opacity, row3Translate, 340),
    ]).start();
  }, [
    row1Opacity,
    row1Translate,
    row2Opacity,
    row2Translate,
    row3Opacity,
    row3Translate,
  ]);

  // Điều khiển hoạt ảnh xung nhịp cho chấm trạng thái kết nối khi đang trong giai đoạn xác thực
  useEffect(() => {
    if (step !== "verifying") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.6,
          duration: 800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 600,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [step, pulseScale]);

  // Hoàn tất quá trình lấy hàng và mở màn thông tin bưu kiện, không có mã bưu kiện thì về trang chủ
  const handleDone = useCallback(() => {
    if (autoFinishTimerRef.current) {
      clearTimeout(autoFinishTimerRef.current);
      autoFinishTimerRef.current = null;
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    fetchMyPackages().catch(() => {});
    if (packageId) {
      router.replace({ pathname: "/locker/parcel-info", params: { id: packageId } });
    } else {
      router.replace("/(tabs)");
    }
  }, [router, fetchMyPackages, packageId]);

  // Chạy hoạt ảnh chuyển sang trạng thái đã mở khóa và mở cánh cửa ba chiều
  const playUnlockedAnimation = useCallback(() => {
    Animated.parallel([
      Animated.timing(statusOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(statusSlide, {
        toValue: -8,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep("unlocked");

      statusSlide.setValue(10);
      Animated.parallel([
        Animated.timing(statusOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(statusSlide, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();

      Animated.timing(doorProgress, {
        toValue: 1,
        duration: 700,
        delay: 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      Animated.parallel([
        Animated.timing(ctaOpacity, {
          toValue: 1,
          duration: 320,
          delay: 400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ctaTranslate, {
          toValue: 0,
          duration: 320,
          delay: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [
    doorProgress,
    statusOpacity,
    statusSlide,
    ctaOpacity,
    ctaTranslate,
  ]);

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

      setStep("verifying");
      setErrorMessage("");
      setStationCheck("checking");
      setAuthCheck("waiting");
      setActuatorCheck("waiting");

      doorProgress.setValue(0);
      statusOpacity.setValue(1);
      statusSlide.setValue(0);
      ctaOpacity.setValue(0);
      ctaTranslate.setValue(24);

      try {
        // Bằng chứng cự ly chỉ đến từ BLE, mã QR trạm đã quét, hoặc xác nhận cưỡng bức từ luồng quét QR
        const isProximityVerified =
          isNearby || hasQrProof || forceProximity || Boolean(scannedToken);

        if (!isProximityVerified) {
          try {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Warning,
            );
          } catch {}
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
            try {
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning,
              );
            } catch {}
            setStep("idle");
            setStationCheck("waiting");
            setAuthCheck("waiting");
            setActuatorCheck("waiting");
            isUnlockingRef.current = false;
            // Giữ cờ để không tự bật lại hộp thoại vân tay, người dùng phải bấm nút mở tủ
            hasAutoUnlockedRef.current = true;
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

          try {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Warning,
            );
          } catch {}

          if (onPaymentRequired) {
            onPaymentRequired(res);
          }
          return;
        }

        setStationCheck("passed");
        setAuthCheck("checking");
        setActuatorCheck("waiting");
        isPaymentPendingRef.current = false;

        try {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success,
          );
        } catch {}

        playUnlockedAnimation();
      } catch (err: any) {
        isUnlockingRef.current = false;
        hasAutoUnlockedRef.current = false;

        try {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error,
          );
        } catch {}

        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Mã OTP không hợp lệ hoặc kiện hàng đã được nhận";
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
      doorProgress,
      statusOpacity,
      statusSlide,
      ctaOpacity,
      ctaTranslate,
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

  // Tự động kiểm tra trạm và xác thực mở khóa ngay khi người dùng ở trong cự ly gần
  useEffect(() => {
    if (
      !enabled ||
      !isNearby ||
      hasPendingFee ||
      loadingFee ||
      hasAutoUnlockedRef.current ||
      isPaymentPendingRef.current ||
      step === "unlocked" ||
      step === "error"
    ) {
      return;
    }

    hasAutoUnlockedRef.current = true;
    const timer = setTimeout(
      () => {
        handleVerifyAndUnlock();
      },
      hasQrProof ? 800 : 500,
    );

    return () => clearTimeout(timer);
  }, [
    enabled,
    isNearby,
    hasQrProof,
    hasPendingFee,
    loadingFee,
    step,
    handleVerifyAndUnlock,
  ]);

  // Tiếp nhận và xử lý tín hiệu cảm biến phần cứng tủ gửi về qua kết nối socket.
  // Lưu ý: authCheck đại diện cho bước "lấy hàng ra" (cảm biến IR), actuatorCheck cho bước "đóng cửa" (Reed switch)
  const handleHardwareEvent = useCallback(
    (data: HardwareStatusPayload) => {
      const event = (data.event || "").toUpperCase();
      const doorStatus = (data.doorStatus || "").toUpperCase();
      const hasItem = Boolean(data.hasItem);

      if (step !== "unlocked" || hasPendingFee) return;

      if (event === "ITEM_REMOVED" || (!hasItem && event !== "ITEM_DETECTED")) {
        setAuthCheck("passed");
        setActuatorCheck((prev) => (prev === "passed" ? "passed" : "checking"));
      }

      if (event === "ITEM_DETECTED" || hasItem) {
        setAuthCheck("checking");
        if (autoFinishTimerRef.current) {
          clearTimeout(autoFinishTimerRef.current);
          autoFinishTimerRef.current = null;
        }
      }

      if ((event === "DOOR_CLOSED" || doorStatus === "CLOSED") && !hasItem) {
        setAuthCheck("passed");
        setActuatorCheck("passed");

        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}

        if (!autoFinishTimerRef.current) {
          autoFinishTimerRef.current = setTimeout(() => {
            handleDone();
          }, 1500);
        }
      }
    },
    [step, hasPendingFee, handleDone],
  );

  // Kích hoạt kết nối socket đến trạm tủ theo dõi các sự kiện đóng mở thời gian thực
  useLockerHardwareSocket({
    lockerCode: stationCode,
    boxNumber: lockerCode,
    onHardwareEvent: handleHardwareEvent,
  });

  const isUnlocked = step === "unlocked";
  const isError = step === "error";

  const doorRotate = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-58deg"],
  });

  const doorTranslateX = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });

  const doorOpacity = doorProgress.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [1, 0.95, 0.75],
  });

  return {
    step,
    isUnlocked,
    isError,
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
