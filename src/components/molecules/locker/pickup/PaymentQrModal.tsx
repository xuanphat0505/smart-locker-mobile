import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Linking,
  AppState,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { paymentApi } from "@/apis/paymentApi";
import { PaymentRecipientAccount } from "@/types";
import { BankApp, POPULAR_BANK_APPS } from "@/constants/bankApps";
import { detectInstalledBanks, openBankApp } from "@/utils/deeplink.util";
import { BankAppSelectorModal } from "@/components/molecules/payment";

export interface PaymentQrModalProps {
  visible: boolean;
  onClose: () => void;
  orderCode?: number;
  amount?: number;
  qrCodeUrl?: string;
  paymentUrl?: string;
  recipientAccount?: PaymentRecipientAccount;
  description?: string;
  onPaymentSuccess?: (paidUntil?: string) => void;
}

// Hộp thoại hiển thị mã SePay QR và tự động lắng nghe kết quả thanh toán theo thời gian thực
export const PaymentQrModal: React.FC<PaymentQrModalProps> = ({
  visible,
  onClose,
  orderCode,
  amount = 0,
  qrCodeUrl,
  paymentUrl,
  recipientAccount,
  description,
  onPaymentSuccess,
}) => {
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [paidUntilResult, setPaidUntilResult] = useState<string | undefined>();
  const [partialPayment, setPartialPayment] = useState<{
    received: number;
    remaining: number;
  } | null>(null);
  const [installedBanks, setInstalledBanks] = useState<BankApp[]>([]);
  const [activeBank, setActiveBank] = useState<BankApp | null>(null);
  const [isBankSelectorOpen, setIsBankSelectorOpen] = useState<boolean>(false);

  // Tự động kiểm tra các ứng dụng ngân hàng đã cài đặt trên thiết bị khi mở modal
  useEffect(() => {
    if (!visible) return;
    let isMounted = true;
    detectInstalledBanks(POPULAR_BANK_APPS).then((banks) => {
      if (isMounted) {
        setInstalledBanks(banks);
        if (banks.length > 0 && !activeBank) {
          setActiveBank(banks[0]);
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, [visible]);

  // Tự động kiểm tra trạng thái thanh toán qua Auto-Polling và lắng nghe sự kiện khi quay lại ứng dụng
  useEffect(() => {
    if (!visible || !orderCode || isSuccess) {
      return;
    }

    let isMounted = true;
    let pollCount = 0;
    const MAX_POLLS = 450;

    // Kiểm tra trạng thái đơn hàng từ máy chủ và cập nhật giao diện thành công khi thanh toán hoàn tất
    const checkPaymentStatus = async () => {
      try {
        const res = await paymentApi.getPaymentStatus(orderCode);
        if (!isMounted) return;

        if (res.status === "PAID") {
          try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          } catch {}
          setIsSuccess(true);
          setPaidUntilResult(res.paidUntil);
        } else if (
          res.status === "PENDING" &&
          (res.receivedAmount ?? 0) > 0 &&
          (res.remainingAmount ?? 0) > 0
        ) {
          // Đã nhận một phần số tiền: hiển thị phần còn thiếu để cư dân chuyển nốt
          setPartialPayment({
            received: res.receivedAmount ?? 0,
            remaining: res.remainingAmount ?? 0,
          });
        }
      } catch (err) {
        // Bỏ qua lỗi kết nối tạm thời để tiếp tục lần thử kế tiếp
      }
    };

    const pollInterval = setInterval(() => {
      pollCount++;
      if (pollCount > MAX_POLLS) {
        clearInterval(pollInterval);
        return;
      }
      checkPaymentStatus();
    }, 2000);

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active") {
          checkPaymentStatus();
        }
      },
    );

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      appStateSubscription.remove();
    };
  }, [visible, orderCode, isSuccess]);

  // Mở trực tiếp Cổng thanh toán SePay Checkout trên ứng dụng Google Chrome độc lập
  const handleOpenWebCheckout = async () => {
    if (!paymentUrl) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const canOpen = await Linking.canOpenURL(paymentUrl);
      if (canOpen) {
        await Linking.openURL(paymentUrl);
      }
    } catch {
      // Bỏ qua lỗi mở trình duyệt
    }
  };

  // Sao chép nội dung chuyển khoản hoặc số tài khoản vào bộ nhớ tạm
  const handleCopyText = async (text?: string) => {
    if (!text) return;
    try {
      await Clipboard.setStringAsync(text);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  };

  // Mở trực tiếp ứng dụng ngân hàng hoặc mở danh sách lựa chọn nếu chưa xác định
  const handleOpenBankAppPress = async () => {
    if (activeBank && recipientAccount?.accountNumber) {
      await openBankApp({
        bank: activeBank,
        accountNumber: recipientAccount.accountNumber,
        bankBin: recipientAccount.bankBin || "970422",
        amount,
        description: description || `LOCKER${orderCode || ""}`,
        accountName: recipientAccount.accountName,
      });
    } else {
      setIsBankSelectorOpen(true);
    }
  };

  // Xử lý khi người dùng chọn ứng dụng ngân hàng từ modal danh sách
  const handleSelectBank = async (bank: BankApp) => {
    setActiveBank(bank);
    if (recipientAccount?.accountNumber) {
      await openBankApp({
        bank,
        accountNumber: recipientAccount.accountNumber,
        bankBin: recipientAccount.bankBin || "970422",
        amount,
        description: description || `LOCKER${orderCode || ""}`,
        accountName: recipientAccount.accountName,
      });
    }
  };

  // Đóng modal và chuyển tiếp kết quả thanh toán cho màn hình chính
  const handleCompleteFlow = () => {
    setIsSuccess(false);
    onClose();
    if (onPaymentSuccess) {
      onPaymentSuccess(paidUntilResult);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-center items-center px-4">
        <View className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
          {/* Trạng thái 1: Màn hình hiển thị mã SePay QR thanh toán */}
          {!isSuccess ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Header tiêu đề và nút đóng */}
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <Text className="text-[11px] font-geist-bold text-primary uppercase tracking-wider">
                    SEPAY GATEWAY • AUTO CHECK
                  </Text>
                  <Text className="text-[17px] font-hanken-extrabold text-slate-900">
                    Storage Fee Payment
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={onClose}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <Ionicons name="close" size={18} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Khối hiển thị ảnh mã SePay QR */}
              <View className="items-center justify-center p-3 bg-slate-50 border border-slate-200/80 rounded-2xl mb-3">
                {qrCodeUrl ? (
                  <Image
                    source={{ uri: qrCodeUrl }}
                    style={{ width: 220, height: 220 }}
                    resizeMode="contain"
                  />
                ) : (
                  <View className="w-48 h-48 items-center justify-center">
                    <ActivityIndicator size="large" color="#0F172A" />
                    <Text className="text-[12px] font-geist text-slate-400 mt-2">
                      Generating SePay QR...
                    </Text>
                  </View>
                )}

                <Text className="text-[20px] font-hanken-extrabold text-slate-900 mt-2">
                  {amount.toLocaleString("en-US")} VND
                </Text>
              </View>

              {/* Cảnh báo khi đã chuyển một phần số tiền */}
              {partialPayment && (
                <View className="bg-amber-50 border border-amber-200 rounded-2xl py-2.5 px-3 mb-3">
                  <Text className="text-[12px] font-hanken-bold text-amber-900">
                    Partial payment received
                  </Text>
                  <Text className="text-[11px] font-geist text-amber-800 leading-4">
                    Received {partialPayment.received.toLocaleString("en-US")} VND,{" "}
                    {partialPayment.remaining.toLocaleString("en-US")} VND still
                    due. Transfer the remaining amount with the same transfer
                    content.
                  </Text>
                </View>
              )}

              {/* Khối thông báo Auto-Polling đang hoạt động thời gian thực */}
              <View className="flex-row items-center bg-slate-100/80 border border-slate-300/70 rounded-2xl py-2.5 px-3 mb-3">
                <ActivityIndicator size="small" color="#475569" />
                <View className="ml-2.5 flex-1">
                  <Text className="text-[12px] font-hanken-bold text-slate-900">
                    Auto-detecting payment
                  </Text>
                  <Text className="text-[11px] font-geist text-slate-700 leading-4">
                    System will automatically verify and extend storage upon transfer confirmation.
                  </Text>
                </View>
              </View>

              {/* Thông tin tài khoản thụ hưởng BQL */}
              <View className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 mb-3">
                <View className="flex-row justify-between mb-1.5">
                  <Text className="text-[12px] font-geist text-slate-500">
                    Bank:
                  </Text>
                  <Text className="text-[12px] font-hanken-bold text-slate-900 text-right flex-1 ml-2">
                    {recipientAccount?.bankName || "BIDV"}
                  </Text>
                </View>

                <View className="flex-row justify-between mb-1.5">
                  <Text className="text-[12px] font-geist text-slate-500">
                    Account Name:
                  </Text>
                  <Text className="text-[12px] font-hanken-bold text-slate-900 text-right flex-1 ml-2">
                    {recipientAccount?.accountName || "MANAGEMENT BOARD"}
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleCopyText(recipientAccount?.accountNumber)}
                  className="flex-row justify-between items-center mb-1.5"
                >
                  <Text className="text-[12px] font-geist text-slate-500">
                    Account No:
                  </Text>
                  <View className="flex-row items-center">
                    <Text className="text-[12px] font-hanken-bold text-slate-900 mr-1.5">
                      {recipientAccount?.accountNumber || "N/A"}
                    </Text>
                    <Ionicons name="copy-outline" size={13} color="#64748B" />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleCopyText(description || `LOCKER${orderCode || ""}`)}
                  className="flex-row justify-between items-center"
                >
                  <Text className="text-[12px] font-geist text-slate-500">
                    Memo:
                  </Text>
                  <View className="flex-row items-center">
                    <Text className="text-[12px] font-geist-mono font-bold text-primary mr-1.5">
                      {description || `LOCKER${orderCode || ""}`}
                    </Text>
                    <Ionicons name="copy-outline" size={13} color="#475569" />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Nút mở ứng dụng ngân hàng tự động điền thông tin */}
              <View className="mb-3">
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleOpenBankAppPress}
                  className="w-full bg-slate-900 py-3.5 px-4 rounded-2xl items-center justify-between flex-row shadow-sm"
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View
                      style={{
                        backgroundColor: activeBank ? activeBank.color : "#475569",
                      }}
                      className="w-8 h-8 rounded-xl items-center justify-center mr-2.5"
                    >
                      <Text className="text-white text-[10px] font-hanken-extrabold">
                        {activeBank ? activeBank.shortName : "APP"}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-[13px] font-hanken-bold text-white"
                        numberOfLines={1}
                      >
                        {activeBank
                          ? `Pay via ${activeBank.name}`
                          : "Pay via Banking App"}
                      </Text>
                      <Text className="text-[10px] font-geist text-slate-300">
                        Auto-fills account number & memo
                      </Text>
                    </View>
                  </View>

                  <Ionicons name="open-outline" size={16} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Nút thay đổi ứng dụng ngân hàng hoặc chọn MoMo */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsBankSelectorOpen(true)}
                  className="items-center py-1 mt-1"
                >
                  <Text className="text-[11px] font-geist-medium text-primary">
                    {activeBank
                      ? "Choose another bank or wallet"
                      : "View all supported banking apps"}
                  </Text>
                </TouchableOpacity>

                {/* Nút mở cổng thanh toán trực tuyến SePay Checkout */}
                {paymentUrl && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleOpenWebCheckout}
                    className="items-center py-1 mt-1 flex-row justify-center"
                  >
                    <Ionicons name="globe-outline" size={13} color="#475569" />
                    <Text className="text-[11px] font-geist-medium text-primary ml-1 underline">
                      Or open SePay Checkout online
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Hướng dẫn thao tác thanh toán cho cư dân */}
              <View className="bg-slate-50/80 border border-slate-200/60 rounded-2xl py-2.5 px-3 mb-2">
                <Text className="text-[11px] font-geist text-slate-500 text-center leading-4">
                  Scan QR with any banking app or copy transfer details above.
                </Text>
              </View>
            </ScrollView>
          ) : (
            /* Trạng thái 2: Thanh toán thành công, hướng dẫn mở tủ */
            <View className="items-center py-2">
              <View className="w-16 h-16 rounded-full bg-emerald-100 items-center justify-center mb-4">
                <Ionicons name="checkmark-circle" size={40} color="#059669" />
              </View>

              <Text className="text-[18px] font-hanken-extrabold text-slate-900 text-center mb-1">
                Payment Successful!
              </Text>

              <Text className="text-[13px] font-geist text-slate-600 text-center mb-4 leading-5">
                Your pickup deadline has been extended by 24 hours.
              </Text>

              {/* Khối nhắc nhở cơ chế chống Ghost Unlock */}
              <View className="w-full bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mb-5 flex-row items-start">
                <Ionicons
                  name="shield-checkmark"
                  size={18}
                  color="#D97706"
                  style={{ marginTop: 2 }}
                />
                <View className="ml-2.5 flex-1">
                  <Text className="text-[12px] font-hanken-bold text-amber-900">
                    Locker door remains securely locked
                  </Text>
                  <Text className="text-[11px] font-geist text-amber-800 mt-0.5 leading-4">
                    To safeguard parcels, locker doors do not unlock remotely. Please enter your PIN/OTP at the locker station to collect your parcel.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleCompleteFlow}
                className="w-full bg-emerald-600 py-3.5 rounded-2xl items-center justify-center"
              >
                <Text className="text-[14px] font-hanken-bold text-white">
                  Got it, proceed to open
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Modal chọn ứng dụng ngân hàng thanh toán qua Deeplink */}
      <BankAppSelectorModal
        visible={isBankSelectorOpen}
        onClose={() => setIsBankSelectorOpen(false)}
        installedBanks={installedBanks}
        selectedBankId={activeBank?.id}
        onSelectBank={handleSelectBank}
      />
    </Modal>
  );
};
