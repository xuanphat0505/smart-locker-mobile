import { useCallback, useEffect, useRef, useState } from "react";
import * as Haptics from "expo-haptics";
import { userApi } from "@/apis/userApi";
import { getServerMessage } from "@/apis/client";
import { useAuthStore } from "@/store/useAuthStore";
import { showSuccessToast } from "@/config/toastConfig";
import { safeImpact, safeNotification } from "@/utils/haptics";

const PHONE_PATTERN = /^(0|\+84)[35789][0-9]{8}$/;
const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

export type ChangePhoneStep = "phone" | "otp";

// Quản lý luồng đổi số điện thoại hai bước: nhập số mới để nhận OTP SMS rồi nhập OTP để xác nhận
export function useChangePhone(onDone: () => void) {
  const currentPhone = useAuthStore((state) => state.user.phone);
  const applyProfileUpdate = useAuthStore((state) => state.applyProfileUpdate);

  const [step, setStep] = useState<ChangePhoneStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  // Mã phiên của form, tăng mỗi lần reset để bỏ qua phản hồi đến muộn sau khi hộp thoại đã đóng hoặc mở lại
  const sessionRef = useRef(0);
  // Thời điểm mã OTP đang chờ hết hạn, dùng để biết có nên giữ lại bước nhập mã khi mở lại hộp thoại
  const otpExpiresAtRef = useRef(0);

  // Đếm ngược thời gian chờ trước khi được gửi lại mã
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Đưa form về trạng thái ban đầu mỗi lần mở lại hộp thoại
  const reset = useCallback(() => {
    sessionRef.current += 1;
    setLoading(false);
    setStep("phone");
    setPhone("");
    setOtp("");
    setErrorMessage("");
    setCooldown(0);
    setDevOtp(undefined);
    otpExpiresAtRef.current = 0;
  }, []);

  // Giữ nguyên bước nhập mã nếu OTP còn hiệu lực, ngược lại đưa form về ban đầu; trả về true khi đang tiếp tục nhập mã
  const resumeOrReset = useCallback((): boolean => {
    const canResume = step === "otp" && Date.now() < otpExpiresAtRef.current;
    if (canResume) {
      setErrorMessage("");
      return true;
    }
    reset();
    return false;
  }, [step, reset]);

  // Thay đổi số điện thoại đang nhập và xóa lỗi cũ
  const changePhone = useCallback((value: string) => {
    setPhone(value);
    setErrorMessage("");
  }, []);

  // Thay đổi mã OTP đang nhập (chỉ giữ chữ số) và xóa lỗi cũ
  const changeOtp = useCallback((value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, OTP_LENGTH));
    setErrorMessage("");
  }, []);

  // Quay lại bước nhập số để sửa số điện thoại
  const backToPhone = useCallback(() => {
    setStep("phone");
    setOtp("");
    setErrorMessage("");
  }, []);

  // Kiểm tra số mới rồi yêu cầu máy chủ gửi OTP SMS
  const sendOtp = useCallback(async () => {
    const trimmed = phone.trim();
    if (!PHONE_PATTERN.test(trimmed)) {
      setErrorMessage("Enter a valid Vietnamese phone number");
      return;
    }
    if (trimmed === currentPhone) {
      setErrorMessage("This is already your current phone number");
      return;
    }

    const session = sessionRef.current;
    try {
      setLoading(true);
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      const result = await userApi.requestPhoneChangeOtp(trimmed);
      if (session !== sessionRef.current) return;
      setDevOtp(result.devOtp);
      otpExpiresAtRef.current = Date.now() + result.expiresInSeconds * 1000;
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setOtp("");
      setStep("otp");
    } catch (error) {
      if (session !== sessionRef.current) return;
      setErrorMessage(
        getServerMessage(error) || "Unable to send the code. Please try again.",
      );
      safeNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      if (session === sessionRef.current) setLoading(false);
    }
  }, [phone, currentPhone]);

  // Gửi OTP lên máy chủ, thành công thì lưu hồ sơ mới và đóng hộp thoại
  const verifyOtp = useCallback(async () => {
    if (otp.length !== OTP_LENGTH) {
      setErrorMessage(`Enter the ${OTP_LENGTH}-digit code`);
      return;
    }

    const session = sessionRef.current;
    try {
      setLoading(true);
      const updatedProfile = await userApi.verifyPhoneChange(phone.trim(), otp);
      // Số đã được đổi ở máy chủ nên luôn lưu hồ sơ mới, dù hộp thoại đã đóng
      applyProfileUpdate(updatedProfile);
      if (session !== sessionRef.current) return;
      safeNotification(Haptics.NotificationFeedbackType.Success);
      showSuccessToast("Phone number updated");
      reset();
      onDone();
    } catch (error) {
      if (session !== sessionRef.current) return;
      setErrorMessage(
        getServerMessage(error) || "Unable to verify the code. Please try again.",
      );
      safeNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      if (session === sessionRef.current) setLoading(false);
    }
  }, [otp, phone, applyProfileUpdate, onDone, reset]);

  return {
    step,
    phone,
    otp,
    loading,
    errorMessage,
    cooldown,
    devOtp,
    reset,
    resumeOrReset,
    changePhone,
    changeOtp,
    backToPhone,
    sendOtp,
    verifyOtp,
    otpLength: OTP_LENGTH,
  };
}
