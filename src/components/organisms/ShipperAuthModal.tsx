import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLockerStore } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";

interface ShipperAuthModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

// Modal xác thực số điện thoại của tài xế giao hàng qua mã OTP
export default function ShipperAuthModal({
  visible,
  onClose,
  onSuccess,
}: ShipperAuthModalProps) {
  const { sendShipperOtp, verifyShipperOtp } = useLockerStore();

  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Đếm ngược thời gian gửi lại mã OTP
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Reset trạng thái khi đóng mở modal
  useEffect(() => {
    if (!visible) {
      setStep("PHONE");
      setOtp("");
      setDevOtp(undefined);
    }
  }, [visible]);

  // Gửi mã xác thực OTP tới số điện thoại tài xế
  const handleSendOtp = async () => {
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 10) {
      showErrorToast(
        "Số điện thoại không hợp lệ",
        "Vui lòng nhập đúng 10 chữ số điện thoại Việt Nam",
      );
      return;
    }

    setIsSending(true);
    try {
      const res = await sendShipperOtp(cleanPhone);
      setIsSending(false);
      setDevOtp(res?.devOtp);
      setStep("OTP");
      setCountdown(60);
      showSuccessToast(
        "Đã gửi mã OTP",
        res?.message || `Mã 6 số đã tạo cho ${cleanPhone}`,
      );
    } catch (err: any) {
      setIsSending(false);
      const msg =
        err?.response?.data?.message || "Không thể gửi OTP, vui lòng thử lại";
      showErrorToast("Lỗi gửi OTP", msg);
    }
  };

  // Xác minh mã OTP 6 số và kích hoạt phiên làm việc
  const handleVerifyOtp = async () => {
    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      showErrorToast(
        "Mã OTP không hợp lệ",
        "Mã xác thực phải bao gồm đúng 6 chữ số",
      );
      return;
    }

    setIsVerifying(true);
    try {
      await verifyShipperOtp(phone.trim(), cleanOtp);
      setIsVerifying(false);
      showSuccessToast(
        "Xác thực thành công",
        `Đã kích hoạt phiên giao hàng cho tài xế ${phone.trim()}`,
      );
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setIsVerifying(false);
      const msg =
        err?.response?.data?.message ||
        "Mã OTP không chính xác hoặc đã hết hạn";
      showErrorToast("Xác thực thất bại", msg);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-black/80 justify-center items-center p-5"
      >
        <View
          className="bg-surface rounded-2xl p-6 w-full max-w-[400px] border border-outline"
          style={SHADOW.card}
        >
          {/* Header modal */}
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center gap-2.5">
              <View className="w-9 h-9 rounded-full bg-primary/15 items-center justify-center">
                <Ionicons name="shield-checkmark" size={20} color={COLORS.primary} />
              </View>
              <Text className="text-[17px] font-hanken-bold text-on-surface">
                Xác Thực Tài Xế Giao Hàng
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-elevated items-center justify-center border border-outline"
            >
              <Ionicons name="close" size={18} color="#A1A1AA" />
            </TouchableOpacity>
          </View>

          {step === "PHONE" ? (
            /* Bước 1: Nhập số điện thoại tài xế */
            <View>
              <Text className="text-[13px] font-hanken text-on-surface-variant mb-4 leading-5">
                Nhập số điện thoại của bạn để nhận mã xác thực OTP. Hệ thống sẽ ghi nhớ thiết bị này trong 60 ngày để gửi hàng siêu tốc.
              </Text>

              <Text className="text-[12px] font-geist-medium text-on-surface-variant mb-1.5">
                Số điện thoại tài xế (*)
              </Text>
              <View className="flex-row items-center bg-surface-elevated rounded-xl px-3.5 py-3 border border-outline mb-5">
                <Ionicons name="call-outline" size={18} color={COLORS.primary} />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="VD: 0397192664"
                  placeholderTextColor="#71717A"
                  keyboardType="phone-pad"
                  maxLength={10}
                  className="flex-1 ml-2.5 text-on-surface font-hanken-medium text-[15px]"
                />
              </View>

              <TouchableOpacity
                onPress={handleSendOtp}
                disabled={isSending || phone.trim().length < 10}
                className={`py-3.5 rounded-xl items-center justify-center flex-row gap-2 ${
                  phone.trim().length >= 10 && !isSending
                    ? "bg-primary"
                    : "bg-surface-elevated opacity-50"
                }`}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="send-outline" size={18} color="#FFFFFF" />
                    <Text className="text-[15px] font-hanken-bold text-white">
                      Gửi Mã Xác Thực OTP
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            /* Bước 2: Nhập mã OTP 6 số */
            <View>
              <Text className="text-[13px] font-hanken text-on-surface-variant mb-3 leading-5">
                Mã OTP 6 chữ số đã được gửi tới số{" "}
                <Text className="text-on-surface font-hanken-bold">{phone}</Text>.
              </Text>

              {/* Banner trợ giúp mã mẫu trong môi trường thử nghiệm */}
              {devOtp && (
                <TouchableOpacity
                  onPress={() => setOtp(devOtp)}
                  className="bg-primary/10 border border-primary/30 rounded-xl p-3 mb-4 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center gap-2">
                    <Ionicons name="bulb-outline" size={18} color={COLORS.primary} />
                    <Text className="text-[12px] font-hanken text-primary">
                      Mã OTP nhận được: <Text className="font-hanken-bold">{devOtp}</Text>
                    </Text>
                  </View>
                  <Text className="text-[11px] font-hanken-bold text-primary underline">
                    Tự điền
                  </Text>
                </TouchableOpacity>
              )}

              <Text className="text-[12px] font-geist-medium text-on-surface-variant mb-1.5">
                Nhập mã OTP 6 số
              </Text>
              <View className="flex-row items-center bg-surface-elevated rounded-xl px-3.5 py-3 border border-outline mb-4">
                <Ionicons name="key-outline" size={18} color={COLORS.primary} />
                <TextInput
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="------"
                  placeholderTextColor="#71717A"
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus
                  className="flex-1 ml-2.5 text-on-surface font-hanken-bold text-[18px] tracking-[6px]"
                />
              </View>

              <View className="flex-row justify-between items-center mb-5">
                <TouchableOpacity onPress={() => setStep("PHONE")}>
                  <Text className="text-[12px] font-hanken text-on-surface-variant underline">
                    Đổi số điện thoại khác
                  </Text>
                </TouchableOpacity>

                {countdown > 0 ? (
                  <Text className="text-[12px] font-hanken text-on-surface-variant">
                    Gửi lại sau ({countdown}s)
                  </Text>
                ) : (
                  <TouchableOpacity onPress={handleSendOtp}>
                    <Text className="text-[12px] font-hanken-bold text-primary">
                      Gửi lại mã OTP
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                onPress={handleVerifyOtp}
                disabled={isVerifying || otp.trim().length !== 6}
                className={`py-3.5 rounded-xl items-center justify-center flex-row gap-2 ${
                  otp.trim().length === 6 && !isVerifying
                    ? "bg-primary"
                    : "bg-surface-elevated opacity-50"
                }`}
              >
                {isVerifying ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                    <Text className="text-[15px] font-hanken-bold text-white">
                      Xác Thực & Kích Hoạt Phiên
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
