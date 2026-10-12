import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  Alert,
  AppState,
  Linking,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";

import { useLockerStore } from "@/store/useLockerStore";
import { usePickupFlow } from "@/hooks/usePickupFlow";
import { paymentApi } from "@/apis/paymentApi";
import { FeeInfoResponse } from "@/types";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import {
  PickupNavBar,
  StationStatusRow,
  PackageFeeBadge,
  ProximityRadarCard,
  LockerCompartment3DView,
  PickupStatusHeader,
  HardwarePickupProgress,
  PickupActionFooter,
} from "@/components/molecules/locker";

// Màn hình nhận hàng thông minh tại trạm tủ tích hợp mở tủ BLE và phối cảnh 3D
export default function LockerPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const params = useLocalSearchParams<{
    id?: string;
    otp?: string;
    locker?: string;
    box?: string;
    stationCode?: string;
    hasQrProof?: string;
    qrToken?: string;
  }>();

  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [isOpeningCheckout, setIsOpeningCheckout] = useState<boolean>(false);
  const [feeInfo, setFeeInfo] = useState<FeeInfoResponse | null>(null);

  const isScanningLockedRef = useRef<boolean>(false);
  const resetUnlockRef = useRef<() => void>(() => {});
  const { shipments } = useLockerStore();

  const currentShipment = shipments.find((s) => s.id === params.id);
  const [resolvedPackageId, setResolvedPackageId] = useState<
    string | undefined
  >(params.id || currentShipment?.id);
  const packageId = resolvedPackageId || params.id || currentShipment?.id;
  // Đang chờ tải biểu phí ngay từ đầu để không tự mở khóa trước khi biết đơn có nợ phí hay không
  const [loadingFee, setLoadingFee] = useState<boolean>(Boolean(packageId));
  const lockerCode =
    params.locker || params.box || currentShipment?.lockerCode || "";
  const targetStation =
    params.stationCode || currentShipment?.stationCode || "";
  const otpCode = params.otp || currentShipment?.otpCode || "";
  const hasQrProof = params.hasQrProof === "true" || params.hasQrProof === "1";
  // Số ngăn có thể chưa biết (nhập PIN thủ công, server tự xác định ngăn từ OTP) nên chỉ bắt buộc trạm và OTP
  const isMissingPickupData = !targetStation || !otpCode;

  // Kiểm tra xem kiện hàng có đang nợ phí lưu kho hoặc phí theo lượt hay không
  const hasPendingFee = Boolean(feeInfo && feeInfo.feeDue > 0);

  // Tải thông tin biểu phí và thời hạn lưu kho của kiện hàng
  const loadFeeInfo = useCallback(async () => {
    if (!packageId) return;
    setLoadingFee(true);
    try {
      const data = await paymentApi.checkFee(packageId);
      setFeeInfo(data);
      // Chỉ khi phí bằng 0 mới cho phép kích hoạt lại cờ mở tủ (hook tự bỏ qua nếu không đang chờ thanh toán)
      if (data && data.feeDue === 0) {
        resetUnlockRef.current();
      }
    } catch {
      // Lỗi mạng không chặn người dùng: server vẫn kiểm tra phí và trả requiresPayment khi mở tủ
    } finally {
      setLoadingFee(false);
    }
  }, [packageId]);

  useEffect(() => {
    loadFeeInfo();
  }, [loadFeeInfo]);

  // Tự động kiểm tra lại cước phí khi người dùng quay lại ứng dụng từ ngân hàng hoặc trình duyệt
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        loadFeeInfo();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [loadFeeInfo]);

  // Mở trực tiếp Cổng thanh toán SePay Checkout trên In-App Browser hoặc trình duyệt hệ thống
  const openPaymentBrowser = useCallback(async (paymentUrl: string) => {
    if (!paymentUrl) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    try {
      await Linking.openURL(paymentUrl);
    } catch {
      Alert.alert("Lỗi", "Không thể mở trang thanh toán trên trình duyệt");
    }
  }, []);

  // Khởi tạo phiên thanh toán mở tủ quá hạn và mở Cổng thanh toán SePay Checkout
  const handleOpenPaymentCheckout = async (targetPkgId?: unknown) => {
    // Chỉ nhận mã đơn dạng chuỗi, tránh nhận nhầm sự kiện chạm khi gắn trực tiếp vào onPress
    const pkgId = typeof targetPkgId === "string" ? targetPkgId : packageId;
    if (!pkgId || isOpeningCheckout) return;
    setIsOpeningCheckout(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const intent = await paymentApi.createPaymentIntent({
        packageId: pkgId,
        paymentType: "OVERDUE_PICKUP",
      });
      if (intent?.paymentUrl) {
        await openPaymentBrowser(intent.paymentUrl);
      } else {
        Alert.alert("Lỗi thanh toán", "Không tạo được đường dẫn thanh toán");
      }
    } catch (err: any) {
      Alert.alert(
        "Lỗi khởi tạo thanh toán",
        err?.response?.data?.message || "Không thể khởi tạo phiên thanh toán",
      );
    } finally {
      setIsOpeningCheckout(false);
    }
  };

  // Hook điều phối toàn bộ luồng nghiệp vụ mở tủ kết nối phần cứng và hoạt ảnh 3D
  const {
    step,
    isUnlocked,
    isError,
    errorMessage,
    stationLatency,
    stationCheck,
    authCheck,
    actuatorCheck,
    isBleScanning,
    isNearby,
    rssi,
    distanceMeters,
    verificationMethod,
    confirmProximityByQr,
    resetUnlock,
    handleVerifyAndUnlock,
    handleDone,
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
  } = usePickupFlow({
    stationCode: targetStation,
    lockerCode,
    otpCode,
    hasQrProof,
    initialQrToken: params.qrToken,
    hasPendingFee,
    loadingFee,
    enabled: !isMissingPickupData,
    onPaymentRequired: async (data: any) => {
      if (data?.packageId && !resolvedPackageId) {
        setResolvedPackageId(data.packageId);
      }
      if (data?.paymentUrl) {
        await openPaymentBrowser(data.paymentUrl);
      } else if (data?.packageId) {
        await handleOpenPaymentCheckout(data.packageId);
      }
    },
  });

  resetUnlockRef.current = resetUnlock;

  // Xử lý khi camera quét trúng mã QR trạm tủ
  const handleQrScanSuccess = (rawData: string, _mode: ScanMode) => {
    if (isScanningLockedRef.current) return;

    const trimmed = rawData.trim();
    let scannedStation = "";
    let token: string | undefined = undefined;

    if (trimmed.includes(":")) {
      const parts = trimmed.split(":");
      scannedStation = parts[0].trim().toUpperCase();
      token = parts[1]?.trim().toUpperCase();
    } else if (trimmed.startsWith("smartlocker://")) {
      try {
        const url = new URL(trimmed);
        const pathParts = url.pathname.replace(/^\//, "").split("/");
        scannedStation = pathParts[pathParts.length - 1]?.toUpperCase() || "";
        token = url.searchParams.get("token")?.toUpperCase() || undefined;
      } catch {
        scannedStation = trimmed.toUpperCase();
      }
    } else {
      scannedStation = trimmed.toUpperCase();
    }

    if (scannedStation !== targetStation.toUpperCase()) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch {}
      Alert.alert(
        "Mã trạm không trùng khớp",
        `Bạn đang quét trạm ${scannedStation}, nhưng đơn hàng này ở trạm ${targetStation}. Vui lòng quét đúng trạm!`,
      );
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    isScanningLockedRef.current = true;
    setIsScannerOpen(false);
    confirmProximityByQr(token);

    setTimeout(() => {
      isScanningLockedRef.current = false;
    }, 1500);
  };

  // Thiếu thông tin đơn hàng thì không dựng luồng mở tủ, tránh mở nhầm bằng dữ liệu mặc định
  if (isMissingPickupData) {
    return (
      <View
        className="flex-1 bg-background items-center justify-center px-8"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Text className="text-[16px] font-hanken-bold text-slate-700 text-center">
          Order information not found
        </Text>
        <Text className="text-[13px] font-geist text-slate-400 text-center mt-2">
          Please go back and select the parcel you want to pick up again.
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="h-[48px] px-8 rounded-full bg-primary items-center justify-center mt-6"
        >
          <Text className="text-[14px] font-hanken-bold text-white">
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header đỉnh: Nút quay lại và tiêu đề ngăn tủ */}
      <PickupNavBar
        lockerCode={lockerCode}
        isUnlocked={isUnlocked}
        isError={isError}
        onBackPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 36,
        }}
      >
        {/* Thông tin mã trạm tủ và trạng thái kết nối */}
        <StationStatusRow
          targetStation={targetStation}
          step={step}
          isUnlocked={isUnlocked}
          isError={isError}
          pulseScale={pulseScale}
        />

        {/* Thẻ biểu phí 4 chặng và trạng thái lưu kho bưu kiện */}
        <PackageFeeBadge
          feeInfo={feeInfo}
          loading={loadingFee}
          onPressPay={() => handleOpenPaymentCheckout()}
        />

        {/* Thẻ radar báo khoảng cách BLE hoặc mã QR */}
        <ProximityRadarCard
          isNearby={isNearby}
          isBleScanning={isBleScanning}
          verificationMethod={verificationMethod}
          distanceMeters={distanceMeters}
          rssi={rssi}
          targetStation={targetStation}
        />

        {/* Khối mô phỏng trạm tủ và khoang mục tiêu phối cảnh 3D */}
        <LockerCompartment3DView
          lockerCode={lockerCode}
          isUnlocked={isUnlocked}
          isError={isError}
          authCheck={authCheck}
          doorOpacity={doorOpacity}
          doorTranslateX={doorTranslateX}
          doorRotate={doorRotate}
        />

        {/* Khối tiêu đề thông điệp trạng thái mở khóa */}
        <PickupStatusHeader
          step={step}
          isUnlocked={isUnlocked}
          isError={isError}
          isNearby={isNearby}
          isBleScanning={isBleScanning}
          verificationMethod={verificationMethod}
          distanceMeters={distanceMeters}
          targetStation={targetStation}
          lockerCode={lockerCode}
          errorMessage={errorMessage}
          stationCheck={stationCheck}
          authCheck={authCheck}
          actuatorCheck={actuatorCheck}
          statusOpacity={statusOpacity}
          statusSlide={statusSlide}
          hasPendingFee={hasPendingFee}
        />

        {/* Bảng tiến trình kiểm tra 3 bước phần cứng */}
        <HardwarePickupProgress
          stationCheck={stationCheck}
          authCheck={authCheck}
          actuatorCheck={actuatorCheck}
          isError={isError}
          stationLatency={stationLatency}
          row1Opacity={row1Opacity}
          row1Translate={row1Translate}
          row2Opacity={row2Opacity}
          row2Translate={row2Translate}
          row3Opacity={row3Opacity}
          row3Translate={row3Translate}
        />

        {/* Cụm nút thao tác mở tủ và trạng thái chân trang */}
        <PickupActionFooter
          step={step}
          isUnlocked={isUnlocked}
          isError={isError}
          isNearby={isNearby}
          isBleScanning={isBleScanning}
          lockerCode={lockerCode}
          targetStation={targetStation}
          authCheck={authCheck}
          actuatorCheck={actuatorCheck}
          ctaOpacity={ctaOpacity}
          ctaTranslate={ctaTranslate}
          handleDone={handleDone}
          handleVerifyAndUnlock={handleVerifyAndUnlock}
          onScanPress={() => {
            isScanningLockedRef.current = false;
            setIsScannerOpen(true);
          }}
          onBackPress={() => router.back()}
          hasPendingFee={hasPendingFee}
          feeAmount={feeInfo?.feeDue}
          onPayPress={() => handleOpenPaymentCheckout()}
        />
      </ScrollView>

      {/* Modal quét mã QR xác thực cự ly gần tại chỗ */}
      {isScannerOpen && (
        <Modal
          visible={isScannerOpen}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={() => setIsScannerOpen(false)}
        >
          <CameraScannerOverlay
            onScanSuccess={handleQrScanSuccess}
            onClose={() => setIsScannerOpen(false)}
            onManualInputPress={() => {
              setIsScannerOpen(false);
              router.push("/locker/enter-pin");
            }}
          />
        </Modal>
      )}
    </View>
  );
}
