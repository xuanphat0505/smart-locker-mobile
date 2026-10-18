import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useLockerStore } from "@/store/useLockerStore";
import { usePickupFlow } from "@/hooks/usePickupFlow";
import { usePickupPayment } from "@/hooks/usePayment";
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
  ParcelReadyView,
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

  const isScanningLockedRef = useRef<boolean>(false);
  const resetUnlockRef = useRef<() => void>(() => {});
  const { shipments } = useLockerStore();

  const currentShipment = shipments.find((s) => s.id === params.id);
  const [resolvedPackageId, setResolvedPackageId] = useState<
    string | undefined
  >(params.id || currentShipment?.id);
  const packageId = resolvedPackageId || params.id || currentShipment?.id;
  const lockerCode =
    params.locker || params.box || currentShipment?.lockerCode || "";
  const targetStation =
    params.stationCode || currentShipment?.stationCode || "";
  const otpCode = params.otp || currentShipment?.otpCode || "";
  const hasQrProof = params.hasQrProof === "true" || params.hasQrProof === "1";
  // Số ngăn có thể chưa biết (nhập PIN thủ công, server tự xác định ngăn từ OTP) nên chỉ bắt buộc trạm và OTP
  const isMissingPickupData = !targetStation || !otpCode;

  // Phí lưu kho và thanh toán mở tủ quá hạn; khi phí về 0 thì cho phép hook mở tủ kích hoạt lại
  const {
    feeInfo,
    loadingFee,
    hasPendingFee,
    openPaymentBrowser,
    openPaymentCheckout,
  } = usePickupPayment(packageId, () => resetUnlockRef.current());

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
    packageId,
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
        await openPaymentCheckout(data.packageId);
      }
    },
  });

  resetUnlockRef.current = resetUnlock;

  // Mở biểu mẫu báo lỗi với nhóm tủ và mã trạm của đơn đang nhận
  const handleReportProblem = () => {
    router.push({
      pathname: "/issues/new",
      params: { category: "LOCKER", lockerCode: targetStation },
    });
  };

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
        "Locker Mismatch",
        `You scanned locker ${scannedStation}, but this parcel is at locker ${targetStation}. Please scan the correct locker.`,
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

  // Tủ đã mở: chuyển sang màn hướng dẫn lấy hàng, logic cảm biến trong hook vẫn chạy phía sau
  if (isUnlocked) {
    return (
      <ParcelReadyView
        lockerCode={lockerCode}
        onReceived={handleDone}
        onNeedHelp={handleReportProblem}
      />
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
          onPressPay={() => openPaymentCheckout()}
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
          onReportPress={handleReportProblem}
          hasPendingFee={hasPendingFee}
          feeAmount={feeInfo?.feeDue}
          onPayPress={() => openPaymentCheckout()}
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
