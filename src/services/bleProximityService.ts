import { Platform, PermissionsAndroid } from "react-native";
import Constants, { AppOwnership } from "expo-constants";

// Hằng số UUID dịch vụ trạm tủ thông minh đồng bộ với firmware ESP32
export const LOCKER_SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";

// Ngưỡng RSSI kích hoạt mở khóa tương đương bán kính khoảng 1 đến 3 mét
export const PROXIMITY_RSSI_THRESHOLD = -68;

// Ngưỡng RSSI để rời vùng gần thấp hơn ngưỡng vào, tạo độ trễ chống nhảy qua lại sát ngưỡng
export const PROXIMITY_RSSI_LEAVE_THRESHOLD = -75;

export interface ProximityScanResult {
  rssi: number;
  estimatedDistanceMeters: number;
  isNearby: boolean;
}

class BleProximityService {
  private bleManagerInstance: any = null;
  private isScanning: boolean = false;
  private isNativeSupported: boolean = false;
  private recentRssiSamples: number[] = [];
  private wasNearby: boolean = false;

  constructor() {
    this.initBleManager();
  }

  // Khởi tạo thực thể BleManager an toàn chống vỡ ứng dụng khi chạy trên Expo Go
  private initBleManager() {
    const isExpoGo = Constants.appOwnership === AppOwnership.Expo;
    if (isExpoGo) {
      this.isNativeSupported = false;
      return;
    }

    try {
      // Dynamic import để tránh nạp native module khi không tương thích
      const blePlx = require("react-native-ble-plx");
      if (blePlx && blePlx.BleManager) {
        this.bleManagerInstance = new blePlx.BleManager();
        this.isNativeSupported = true;
      }
    } catch {
      this.isNativeSupported = false;
    }
  }

  // Kiểm tra thiết bị có hỗ trợ quét BLE Native hay không
  public checkNativeSupported(): boolean {
    return this.isNativeSupported && this.bleManagerInstance !== null;
  }

  // Yêu cầu quyền truy cập Bluetooth trên các phiên bản hệ điều hành Android
  public async requestBluetoothPermissions(): Promise<boolean> {
    if (Platform.OS !== "android") {
      return true;
    }

    try {
      const apiLevel = Platform.Version;
      if (typeof apiLevel === "number" && apiLevel >= 31) {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          // PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);

        return (
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
            PermissionsAndroid.RESULTS.GRANTED
        );
      }

      const locationGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      return locationGranted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  }

  // Ước lượng khoảng cách tương đối theo mét từ chỉ số cường độ tín hiệu RSSI
  public estimateDistance(rssi: number): number {
    const txPowerAtOneMeter = -59;
    const pathLossExponent = 2.0;

    if (rssi === 0) {
      return -1;
    }

    const ratio = (txPowerAtOneMeter - rssi) / (10 * pathLossExponent);
    const distance = Math.pow(10, ratio);
    return Math.round(distance * 10) / 10;
  }

  // Tính trung bình trượt của các mẫu RSSI gần nhất để giảm thiểu nhiễu sóng vô tuyến
  private smoothRssi(newRssi: number): number {
    this.recentRssiSamples.push(newRssi);
    if (this.recentRssiSamples.length > 5) {
      this.recentRssiSamples.shift();
    }

    const sum = this.recentRssiSamples.reduce((acc, val) => acc + val, 0);
    return Math.round(sum / this.recentRssiSamples.length);
  }

  // Bắt đầu quét tìm kiếm tín hiệu Bluetooth phát ra từ trạm tủ mục tiêu
  public async startScanning(
    targetStationCode: string,
    onResult: (result: ProximityScanResult) => void
  ): Promise<boolean> {
    if (!this.checkNativeSupported()) {
      return false;
    }

    const hasPermission = await this.requestBluetoothPermissions();
    if (!hasPermission) {
      return false;
    }

    if (this.isScanning) {
      this.stopScanning();
    }

    this.recentRssiSamples = [];
    this.wasNearby = false;
    this.isScanning = true;

    try {
      // Lớp 1: hệ điều hành chỉ báo về thiết bị phát đúng Service UUID của Smart Locker
      this.bleManagerInstance.startDeviceScan(
        [LOCKER_SERVICE_UUID],
        { allowDuplicates: true },
        (error: any, device: any) => {
          if (error) {
            this.stopScanning();
            return;
          }

          if (!device) return;

          // Lớp 2: tên quảng bá phải trùng chính xác mã trạm để phân biệt các tủ với nhau
          const deviceName = device.localName || device.name || "";
          const isMatchedCode =
            deviceName.trim().toUpperCase() ===
            targetStationCode.trim().toUpperCase();

          if (isMatchedCode && typeof device.rssi === "number") {
            const smoothedRssi = this.smoothRssi(device.rssi);
            const distance = this.estimateDistance(smoothedRssi);
            // Đang ở gần thì chỉ rời khi RSSI tụt dưới ngưỡng rời, chưa ở gần thì phải vượt ngưỡng vào
            const isNearby =
              smoothedRssi >=
              (this.wasNearby
                ? PROXIMITY_RSSI_LEAVE_THRESHOLD
                : PROXIMITY_RSSI_THRESHOLD);
            this.wasNearby = isNearby;

            onResult({
              rssi: smoothedRssi,
              estimatedDistanceMeters: distance,
              isNearby,
            });
          }
        }
      );
      return true;
    } catch {
      this.isScanning = false;
      return false;
    }
  }

  // Dừng quá trình quét sóng Bluetooth để tiết kiệm pin thiết bị
  public stopScanning() {
    if (this.bleManagerInstance && this.isScanning) {
      try {
        this.bleManagerInstance.stopDeviceScan();
      } catch {}
      this.isScanning = false;
    }
  }
}

export const bleProximityService = new BleProximityService();
