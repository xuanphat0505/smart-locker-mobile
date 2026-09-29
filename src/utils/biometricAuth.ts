import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

export const STORAGE_KEY_BIOMETRIC_LOCKER = "SMART_LOCKER_SEC_BIOMETRIC_LOCKER";

export interface BiometricSupportStatus {
  hasHardware: boolean;
  isEnrolled: boolean;
  hasFingerprint: boolean;
  error?: string;
}

// Kiểm tra tính sẵn sàng của phần cứng sinh trắc học và vân tay trên thiết bị
export async function checkBiometricSupport(): Promise<BiometricSupportStatus> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return {
        hasHardware: false,
        isEnrolled: false,
        hasFingerprint: false,
        error: "Device does not support biometric hardware",
      };
    }

    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      return {
        hasHardware: true,
        isEnrolled: false,
        hasFingerprint: false,
        error: "No fingerprint enrolled in device settings",
      };
    }

    const supportedTypes =
      await LocalAuthentication.supportedAuthenticationTypesAsync();
    const hasFingerprint = supportedTypes.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    );

    return {
      hasHardware: true,
      isEnrolled: true,
      hasFingerprint,
    };
  } catch {
    return {
      hasHardware: false,
      isEnrolled: false,
      hasFingerprint: false,
      error: "Unable to verify biometric sensors",
    };
  }
}

// Kích hoạt hộp thoại quét vân tay của hệ điều hành để xác thực quyền mở tủ
export async function authenticateWithFingerprint(
  promptMessage: string = "Scan fingerprint to unlock locker compartment",
): Promise<boolean> {
  try {
    const support = await checkBiometricSupport();
    if (!support.hasHardware || !support.isEnrolled) {
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: "Cancel",
      fallbackLabel: "Use Passcode",
      disableDeviceFallback: false,
    });

    return result.success;
  } catch {
    return false;
  }
}

// Đọc trạng thái cấu hình bảo vệ mở tủ bằng vân tay từ bộ nhớ an toàn
export async function getBiometricLockerProtection(): Promise<boolean> {
  try {
    const stored = await SecureStore.getItemAsync(STORAGE_KEY_BIOMETRIC_LOCKER);
    return stored === "true";
  } catch {
    return false;
  }
}

// Lưu trạng thái cấu hình bảo vệ mở tủ bằng vân tay vào bộ nhớ an toàn
export async function setBiometricLockerProtection(
  enabled: boolean,
): Promise<void> {
  try {
    await SecureStore.setItemAsync(
      STORAGE_KEY_BIOMETRIC_LOCKER,
      String(enabled),
    );
  } catch {}
}
