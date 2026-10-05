import React, { useState, useRef } from "react";
import { View, ScrollView, Modal, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useLockerStore } from "@/store/useLockerStore";
import { usePickupFlow } from "@/hooks/usePickupFlow";
import { paymentApi } from "@/apis/paymentApi";
import { FeeInfoResponse, PaymentRecipientAccount } from "@/types";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import {
  PickupNavBar,
  StationStatusRow,
  PackageFeeBadge,
  PaymentQrModal,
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
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [feeInfo, setFeeInfo] = useState<FeeInfoResponse | null>(null);
  const [loadingFee, setLoadingFee] = useState<boolean>(false);
  const [paymentData, setPaymentData] = useState<{
    orderCode?: number;
    amount?: number;
    qrCodeUrl?: string;
    paymentUrl?: string;
    recipientAccount?: PaymentRecipientAccount;
    description?: string;
  } | null>(null);

  const isScanningLockedRef = useRef<boolean>(false);
  const { shipments } = useLockerStore();

  const currentShipment = shipments.find((s) => s.id === params.id);
  const packageId = params.id || currentShipment?.id;
  const lockerCode = params.locker || params.box || currentShipment?.lockerCode || "14";
  const targetStation = params.stationCode || currentShipment?.stationCode || "LK-S101-01";
  const otpCode = params.otp || currentShipment?.otpCode || "788011";
  const hasQrProof = params.hasQrProof === "true" || params.hasQrProof === "1";

  // Tải thông tin biểu phí và thời hạn lưu kho của kiện hàng
  const loadFeeInfo = React.useCallback(async () => {
    if (!packageId) return;
    setLoadingFee(true);
    try {
      const data = await paymentApi.checkFee(packageId);
      setFeeInfo(data);
    } catch {
      // Bỏ qua lỗi kết nối ngầm
    } finally {
      setLoadingFee(false);
    }
  }, [packageId]);

  React.useEffect(() => {
    loadFeeInfo();
  }, [loadFeeInfo]);

  // Khởi tạo phiên thanh toán mở tủ quá hạn khi người dùng bấm nộp phí chủ động
  const handleOpenPaymentModal = async () => {
    if (!packageId) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const intent = await paymentApi.createPaymentIntent({
        packageId,
        paymentType: "OVERDUE_PICKUP",
      });
      setPaymentData({
        orderCode: intent.orderCode,
        amount: intent.amount,
        qrCodeUrl: intent.qrCodeUrl,
        paymentUrl: intent.paymentUrl,
        recipientAccount: intent.recipientAccount,
        description: intent.description,
      });
      setIsPaymentModalOpen(true);
    } catch (err: any) {
      Alert.alert(
        "Payment Initialization Error",
        err?.response?.data?.message || "Failed to generate SePay QR code",
      );
    }
  };

  // Cập nhật lại thông tin phí sau khi thanh toán thành công
  const handlePaymentSuccess = async (paidUntil?: string) => {
    if (paidUntil) {
      setFeeInfo((prev) =>
        prev
          ? {
              ...prev,
              isOverdue: false,
              feeDue: 0,
              paidUntil,
            }
          : null,
      );
    }
    await loadFeeInfo();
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
    isExpoGo,
    isBleSupported,
    verificationMethod,
    simulateNearbyForTesting,
    confirmProximityByQr,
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
    onPaymentRequired: (data: any) => {
      setPaymentData({
        orderCode: data.orderCode,
        amount: data.feeAmount,
        qrCodeUrl: data.qrCodeUrl,
        paymentUrl: data.paymentUrl,
        recipientAccount: data.recipientAccount,
        description:
          data.description ||
          (data.orderCode ? `LOCKER${data.orderCode}` : undefined),
      });
      setIsPaymentModalOpen(true);
    },
  });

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
          onPressPay={handleOpenPaymentModal}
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
          isExpoGo={isExpoGo}
          isBleSupported={isBleSupported}
          lockerCode={lockerCode}
          targetStation={targetStation}
          authCheck={authCheck}
          actuatorCheck={actuatorCheck}
          ctaOpacity={ctaOpacity}
          ctaTranslate={ctaTranslate}
          handleDone={handleDone}
          handleVerifyAndUnlock={handleVerifyAndUnlock}
          simulateNearbyForTesting={simulateNearbyForTesting}
          onScanPress={() => {
            isScanningLockedRef.current = false;
            setIsScannerOpen(true);
          }}
          onBackPress={() => router.back()}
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

      {/* Modal hiển thị mã SePay QR thanh toán phí lưu kho */}
      <PaymentQrModal
        visible={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        orderCode={paymentData?.orderCode}
        amount={paymentData?.amount}
        qrCodeUrl={paymentData?.qrCodeUrl}
        paymentUrl={paymentData?.paymentUrl}
        recipientAccount={paymentData?.recipientAccount}
        description={paymentData?.description}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </View>
  );
}