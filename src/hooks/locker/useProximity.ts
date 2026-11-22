import { useState, useEffect, useCallback, useRef } from "react";
import Constants, { AppOwnership } from "expo-constants";
import { bleProximityService, ProximityScanResult } from "@/services/bleProximityService";

// Thời gian không nhận được gói tin BLE từ trạm thì coi như người dùng đã rời xa
const SIGNAL_LOST_TIMEOUT_MS = 5000;

export interface UseProximityOptions {
  stationCode: string;
  hasQrProof?: boolean;
  autoScan?: boolean;
}

export interface UseProximityReturn {
  isScanning: boolean;
  isNearby: boolean;
  rssi: number | null;
  distanceMeters: number | null;
  isExpoGo: boolean;
  isBleSupported: boolean;
  verificationMethod: "BLE" | "QR" | "NONE";
  retryScan: () => void;
  simulateNearbyForTesting: () => void;
  confirmProximityByQr: () => void;
}

// Hook React quản lý việc xác thực cự ly gần của người dùng trước trạm tủ thông minh
export function useProximity({
  stationCode,
  hasQrProof = false,
  autoScan = true,
}: UseProximityOptions): UseProximityReturn {
  const isExpoGo = Constants.appOwnership === AppOwnership.Expo;
  const isBleSupported = bleProximityService.checkNativeSupported();

  const [isScanning, setIsScanning] = useState(false);
  const [rssi, setRssi] = useState<number | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [isNearby, setIsNearby] = useState(Boolean(hasQrProof));
  const [verificationMethod, setVerificationMethod] = useState<"BLE" | "QR" | "NONE">(
    hasQrProof ? "QR" : "NONE"
  );

  const isMountedRef = useRef(true);
  // Đánh dấu trạng thái gần hiện tại do BLE xác lập, để chỉ BLE mới được hạ về xa (không đụng tới xác nhận QR)
  const isBleNearbyRef = useRef(false);
  const signalLostTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hủy bộ đếm mất tín hiệu đang chạy
  const clearSignalLostTimer = useCallback(() => {
    if (signalLostTimerRef.current) {
      clearTimeout(signalLostTimerRef.current);
      signalLostTimerRef.current = null;
    }
  }, []);

  // Đưa trạng thái về xa trạm khi BLE đang là nguồn xác nhận cự ly
  const markFarAway = useCallback(() => {
    if (!isMountedRef.current || !isBleNearbyRef.current) return;
    isBleNearbyRef.current = false;
    setIsNearby(false);
    setVerificationMethod("NONE");
  }, []);

  // Xử lý kết quả quét tín hiệu sóng Bluetooth cập nhật trạng thái thời gian thực
  const handleScanResult = useCallback(
    (result: ProximityScanResult) => {
      if (!isMountedRef.current) return;

      setRssi(result.rssi);
      setDistanceMeters(result.estimatedDistanceMeters);

      if (result.isNearby) {
        isBleNearbyRef.current = true;
        setIsNearby(true);
        setVerificationMethod("BLE");
      } else {
        markFarAway();
      }

      // Không nhận thêm gói tin nào trong thời gian quy định nghĩa là đã ra khỏi vùng phủ sóng
      clearSignalLostTimer();
      signalLostTimerRef.current = setTimeout(() => {
        setRssi(null);
        setDistanceMeters(null);
        markFarAway();
      }, SIGNAL_LOST_TIMEOUT_MS);
    },
    [markFarAway, clearSignalLostTimer],
  );

  // Bắt đầu quá trình quét sóng Bluetooth tìm kiếm trạm tủ
  const startScan = useCallback(async () => {
    if (hasQrProof) {
      setIsNearby(true);
      setVerificationMethod("QR");
      return;
    }

    if (!isBleSupported || isExpoGo) {
      setIsScanning(false);
      return;
    }

    setIsScanning(true);
    const success = await bleProximityService.startScanning(
      stationCode,
      handleScanResult
    );

    if (!success && isMountedRef.current) {
      setIsScanning(false);
    }
  }, [hasQrProof, isBleSupported, isExpoGo, stationCode, handleScanResult]);

  // Quét lại khi người dùng bấm nút thử lại
  const retryScan = useCallback(() => {
    isBleNearbyRef.current = false;
    clearSignalLostTimer();
    setIsNearby(false);
    setRssi(null);
    setDistanceMeters(null);
    startScan();
  }, [startScan, clearSignalLostTimer]);

  // Hỗ trợ mô phỏng đứng gần phục vụ bảo vệ đồ án khi chạy trên Expo Go
  const simulateNearbyForTesting = useCallback(() => {
    setIsNearby(true);
    setRssi(-65);
    setDistanceMeters(1.8);
    setVerificationMethod("BLE");
  }, []);

  // Xác nhận cự ly gần tức thì khi quét thành công mã QR trạm tủ
  const confirmProximityByQr = useCallback(() => {
    isBleNearbyRef.current = false;
    setIsNearby(true);
    setDistanceMeters(0.5);
    setVerificationMethod("QR");
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    if (hasQrProof) {
      setIsNearby(true);
      setVerificationMethod("QR");
      return;
    }

    if (autoScan) {
      startScan();
    }

    return () => {
      isMountedRef.current = false;
      clearSignalLostTimer();
      bleProximityService.stopScanning();
    };
  }, [autoScan, hasQrProof, startScan, clearSignalLostTimer]);

  return {
    isScanning,
    isNearby,
    rssi,
    distanceMeters,
    isExpoGo,
    isBleSupported,
    verificationMethod,
    retryScan,
    simulateNearbyForTesting,
    confirmProximityByQr,
  };
}
