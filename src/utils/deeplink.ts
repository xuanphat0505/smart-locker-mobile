import { Linking, Platform } from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { safeNotification } from "./haptics";
import { BankApp } from "@/constants/bankApps";

export interface OpenBankAppParams {
  bank: BankApp;
  accountNumber: string;
  bankBin: string;
  amount: number;
  description: string;
  accountName?: string;
}

// Tạo đường dẫn VietQR Universal Deeplink hỗ trợ mở ứng dụng ngân hàng và tự động điền thông tin
export function buildVietQrDeeplink(params: OpenBankAppParams): string {
  const { bank, accountNumber, bankBin, amount, description, accountName } = params;
  const encodedDesc = encodeURIComponent(description);
  const encodedName = encodeURIComponent(accountName || "");
  return `https://dl.vietqr.io/pay?app=${bank.appId}&ba=${accountNumber}@${bankBin}&am=${amount}&tn=${encodedDesc}&bn=${encodedName}`;
}

// Kiểm tra danh sách các ứng dụng ngân hàng hoặc ví điện tử đã được cài đặt trên thiết bị
export async function detectInstalledBanks(banks: BankApp[]): Promise<BankApp[]> {
  const installed: BankApp[] = [];
  for (const bank of banks) {
    try {
      if (bank.scheme) {
        const canOpen = await Linking.canOpenURL(bank.scheme);
        if (canOpen) {
          installed.push(bank);
        }
      }
    } catch {
      // Bỏ qua lỗi truy vấn quyền package visibility của hệ điều hành
    }
  }
  return installed;
}

// Kích hoạt mở ứng dụng ngân hàng hoặc ví MoMo kèm tự động sao chép thông tin chuyển khoản vào bộ nhớ tạm
export async function openBankApp(params: OpenBankAppParams): Promise<boolean> {
  const { bank, description } = params;

  // Tự động sao chép nội dung chuyển khoản để dự phòng
  try {
    await Clipboard.setStringAsync(description);
    safeNotification(Haptics.NotificationFeedbackType.Success);
  } catch {}

  // Xử lý mở ví điện tử MoMo
  if (bank.isWallet || bank.id === "momo") {
    try {
      const canOpen = await Linking.canOpenURL(bank.scheme);
      if (canOpen) {
        await Linking.openURL(bank.scheme);
        return true;
      }
    } catch {}

    const storeUrl = Platform.OS === "ios" 
      ? "https://apps.apple.com/vn/app/momo-chuy%E1%BB%83n-ti%E1%BB%81n-thanh-to%C3%A1n/id918751511"
      : "https://play.google.com/store/apps/details?id=com.mservice.momotransfer";
    await Linking.openURL(storeUrl);
    return true;
  }

  // Xử lý mở ứng dụng ngân hàng thông qua VietQR Universal Deeplink
  const deeplinkUrl = buildVietQrDeeplink(params);
  try {
    await Linking.openURL(deeplinkUrl);
    return true;
  } catch (err) {
    if (bank.scheme) {
      try {
        await Linking.openURL(bank.scheme);
        return true;
      } catch {}
    }
    return false;
  }
}
