import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { authApi } from '@/apis/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import { showSuccessToast, showErrorToast } from '@/config/toastConfig';
import { OTPInputField } from '@/components/atoms';

interface TwoFactorSetupModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Hộp thoại đa bước kích hoạt xác thực hai bước chuẩn phong cách phần cứng công nghiệp
export function TwoFactorSetupModal({
  visible,
  onClose,
  onSuccess,
}: TwoFactorSetupModalProps) {
  const insets = useSafeAreaInsets();
  const updateTwoFactorStatus = useAuthStore(
    (state) => state.updateTwoFactorStatus,
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeTab, setActiveTab] = useState<'qr' | 'manual'>('qr');

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [secret, setSecret] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [otpauthUri, setOtpauthUri] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Tự động khởi tạo khóa bí mật khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      setStep(1);
      setActiveTab('qr');
      setOtpCode('');
      setErrorMessage('');
      setRecoveryCodes([]);
      setCopiedCodes(false);
      loadSecretAndQr();
    }
  }, [visible]);

  // Gọi API sinh khóa bí mật và mã QR từ máy chủ
  const loadSecretAndQr = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await authApi.generate2faSecret();
      setSecret(data.secret);
      setQrCodeDataUrl(data.qrCodeDataUrl);
      if (data.otpauthUri) {
        setOtpauthUri(data.otpauthUri);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate authentication secret';
      setErrorMessage(msg);
      showErrorToast('2FA Setup Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  // Sao chép khóa bí mật vào bộ nhớ tạm
  const handleCopySecret = async () => {
    if (!secret) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    await Clipboard.setStringAsync(secret);
    showSuccessToast('Copied', 'Secret key copied to clipboard.');
  };

  // Mở ứng dụng xác thực trên thiết bị qua liên kết sâu
  const handleOpenAuthenticator = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const uri =
      otpauthUri ||
      `otpauth://totp/SmartLocker?secret=${secret}&issuer=SmartLocker`;
    const supported = await Linking.canOpenURL(uri);
    if (supported) {
      await Linking.openURL(uri);
    } else {
      await handleCopySecret();
      showSuccessToast(
        'Key Copied',
        'Open Google Authenticator and paste the copied key.',
      );
    }
  };

  // Chuyển sang bước nhập mã 6 số
  const handleProceedToVerify = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setErrorMessage('');
    setStep(2);
  };

  // Gửi mã OTP xác thực để hoàn tất kích hoạt 2FA
  const handleVerifyAndTurnOn = async (codeToSubmit?: string) => {
    const cleanCode = (codeToSubmit || otpCode).trim();
    if (cleanCode.length !== 6) {
      setErrorMessage('Verification code must be 6 digits');
      return;
    }

    setVerifying(true);
    setErrorMessage('');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    try {
      const res = await authApi.turnOn2fa({ code: cleanCode });
      setRecoveryCodes(res.recoveryCodes || []);
      updateTwoFactorStatus(true);
      setStep(3);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
      showSuccessToast(
        '2FA Activated',
        'Please save your emergency recovery codes.',
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Invalid or expired verification code';
      setErrorMessage(msg);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
    } finally {
      setVerifying(false);
    }
  };

  // Tự động kiểm tra khi nhập đủ 6 chữ số OTP
  const handleOtpComplete = (code: string) => {
    setOtpCode(code);
    handleVerifyAndTurnOn(code);
  };

  // Sao chép toàn bộ 8 mã khôi phục dự phòng vào bộ nhớ tạm
  const handleCopyAllRecoveryCodes = async () => {
    if (recoveryCodes.length === 0) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const formatted = recoveryCodes.join('\n');
    await Clipboard.setStringAsync(
      `SMART LOCKER - 2FA BACKUP RECOVERY CODES:\n${formatted}\n(Each code can only be used once)`,
    );
    setCopiedCodes(true);
    showSuccessToast(
      '8 Codes Copied',
      'Recovery codes saved to clipboard.',
    );
  };

  // Đóng hộp thoại và xác nhận hoàn thành
  const handleFinish = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onSuccess();
    onClose();
  };

  // Chia chuỗi khóa bí mật thành các cụm 4 ký tự dễ đọc
  const formatSecretChunks = (key: string) => {
    if (!key) return '';
    return key.match(/.{1,4}/g)?.join('  ') || key;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={step === 3 ? handleFinish : onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/60"
      >
        <Pressable
          className="flex-1"
          onPress={step === 3 ? handleFinish : onClose}
        />

        <View
          className="bg-white border-t border-slate-100 rounded-t-[28px] overflow-hidden"
          style={{ paddingBottom: Math.max(insets.bottom + 16, 24) }}
        >
          {/* Thanh tiến trình 3 đoạn cơ khí */}
          <View className="px-6 pt-3 pb-2">
            <View className="flex-row items-center space-x-1.5 mb-3">
              {[1, 2, 3].map((s) => (
                <View
                  key={s}
                  className={`h-1 flex-1 rounded-full ${
                    s === step
                      ? 'bg-primary'
                      : s < step
                        ? 'bg-primary/40'
                        : 'bg-slate-200'
                  }`}
                />
              ))}
            </View>

            {/* Tiêu đề thanh thoát và nút đóng */}
            <View className="flex-row items-center justify-between pb-3 border-b border-slate-100">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-primary uppercase tracking-wider font-semibold">
                  Step 0{step} / 03
                </Text>
                <Text className="text-[18px] font-hanken-extrabold text-slate-900 mt-0.5">
                  {step === 1 && 'Setup Authenticator'}
                  {step === 2 && 'Verify Activation Code'}
                  {step === 3 && 'Backup Recovery Codes'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={step === 3 ? handleFinish : onClose}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200"
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 14 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* BƯỚC 1: THIẾT LẬP AUTHENTICATOR */}
            {step === 1 && (
              <View>
                {/* Bộ chuyển đổi Tab */}
                <View className="flex-row bg-slate-100 rounded-xl p-1 border border-slate-200 w-full mb-4">
                  <TouchableOpacity
                    onPress={() => setActiveTab('qr')}
                    className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'qr' ? 'bg-white border border-slate-200/80' : ''}`}
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold ${activeTab === 'qr' ? 'text-primary' : 'text-slate-500'}`}
                    >
                      Scan QR Code
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setActiveTab('manual')}
                    className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'manual' ? 'bg-white border border-slate-200/80' : ''}`}
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold ${activeTab === 'manual' ? 'text-primary' : 'text-slate-500'}`}
                    >
                      Setup Key
                    </Text>
                  </TouchableOpacity>
                </View>

                {loading ? (
                  <View className="py-12 items-center justify-center">
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text className="text-[12px] font-geist text-slate-500 mt-3">
                      Generating security key...
                    </Text>
                  </View>
                ) : activeTab === 'qr' ? (
                  <View className="items-center mb-5">
                    {/* Khung quét mã */}
                    <View className="relative p-3 bg-white rounded-2xl border border-slate-200">
                      <Image
                        source={{ uri: qrCodeDataUrl }}
                        style={{ width: 170, height: 170 }}
                        resizeMode="contain"
                      />
                    </View>
                    <Text className="text-[12px] font-geist text-slate-500 mt-3 text-center">
                      Scan this QR code using Google Authenticator or any TOTP app
                    </Text>
                  </View>
                ) : (
                  <View className="w-full mb-5">
                    {/* Bảng khóa bảo mật */}
                    <View className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-[11px] font-geist text-slate-500 uppercase tracking-wider">
                          Setup Key
                        </Text>
                        <TouchableOpacity
                          onPress={handleCopySecret}
                          className="flex-row items-center px-2 py-1 rounded bg-white border border-slate-200"
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name="copy-outline"
                            size={12}
                            color={COLORS.primary}
                            style={{ marginRight: 4 }}
                          />
                          <Text className="text-[11px] font-geist-semibold text-primary">
                            Copy
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text
                        className="text-[15px] font-mono text-slate-900 font-bold tracking-widest text-center py-2 bg-white rounded-lg border border-slate-200"
                        selectable
                      >
                        {formatSecretChunks(secret) || 'Loading...'}
                      </Text>
                    </View>

                    {/* Nút Deep Link trực tiếp sang app Authenticator */}
                    <TouchableOpacity
                      onPress={handleOpenAuthenticator}
                      className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 flex-row items-center justify-center"
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="open-outline"
                        size={15}
                        color={COLORS.primary}
                        style={{ marginRight: 6 }}
                      />
                      <Text className="text-[13px] font-hanken-bold text-slate-900">
                        Open in Google Authenticator
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Nút tiếp tục */}
                <TouchableOpacity
                  onPress={handleProceedToVerify}
                  disabled={loading || !secret}
                  className={`w-full py-3.5 rounded-xl items-center justify-center mb-2 ${
                    loading || !secret ? 'bg-primary/40' : 'bg-primary'
                  }`}
                  activeOpacity={0.8}
                >
                  <Text className="text-[14px] font-hanken-bold text-white uppercase tracking-wider">
                    Continue to Verify
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* BƯỚC 2: NHẬP MÃ 6 SỐ */}
            {step === 2 && (
              <View>
                <Text className="text-[13px] font-geist text-slate-500 text-center mb-4 leading-5">
                  Enter the 6-digit code displayed in your authenticator app.
                </Text>

                {/* Cụm ô số OTP */}
                <View className="w-full mb-3">
                  <OTPInputField
                    length={6}
                    value={otpCode}
                    onChangeOTP={(val) => {
                      setOtpCode(val);
                      if (errorMessage) setErrorMessage('');
                    }}
                    onComplete={handleOtpComplete}
                    autoFocus
                  />

                  {/* Nhịp đồng bộ thời gian */}
                  <View className="flex-row items-center justify-center mt-2">
                    <Ionicons
                      name="time-outline"
                      size={13}
                      color="#64748B"
                      style={{ marginRight: 4 }}
                    />
                    <Text className="text-[11px] font-geist text-slate-500">
                      Code refreshes automatically every 30 seconds
                    </Text>
                  </View>

                  {errorMessage ? (
                    <Text className="text-[12px] font-geist text-red-500 text-center mt-2">
                      {errorMessage}
                    </Text>
                  ) : null}
                </View>

                {/* Nút xác nhận */}
                <TouchableOpacity
                  onPress={() => handleVerifyAndTurnOn()}
                  disabled={verifying || otpCode.length !== 6}
                  className={`w-full py-3.5 rounded-xl items-center justify-center mt-2 mb-2 ${
                    verifying || otpCode.length !== 6
                      ? 'bg-primary/40'
                      : 'bg-primary'
                  }`}
                  activeOpacity={0.8}
                >
                  {verifying ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text className="text-[14px] font-hanken-bold text-white uppercase tracking-wider">
                      Enable 2FA
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setStep(1)}
                  className="py-2.5 items-center"
                  activeOpacity={0.7}
                >
                  <Text className="text-[13px] font-geist text-slate-500">
                    Back to Previous Step
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* BƯỚC 3: PHIẾU MÃ KHÔI PHỤC DỰ PHÒNG */}
            {step === 3 && (
              <View>
                <Text className="text-[13px] font-geist text-slate-500 mb-4 leading-5">
                  Save these 8 backup codes in a safe place. Each code can only be used once if you lose access to your authenticator.
                </Text>

                {/* Phiếu in mã khôi phục */}
                <View className="w-full bg-slate-50 rounded-xl border border-slate-200 p-4 mb-4">
                  <View className="flex-row items-center justify-between pb-2 mb-3 border-b border-slate-200">
                    <Text className="text-[11px] font-geist text-primary uppercase tracking-widest font-semibold">
                      Emergency Recovery Codes
                    </Text>
                    <Text className="text-[11px] font-mono text-slate-500">
                      8 single-use codes
                    </Text>
                  </View>

                  {/* Lưới 2 cột số monospace */}
                  <View className="flex-row flex-wrap justify-between">
                    {recoveryCodes.map((code, idx) => (
                      <View
                        key={idx}
                        className="w-[48%] py-1.5 flex-row items-center justify-between"
                      >
                        <Text className="text-[11px] font-mono text-slate-500">
                          0{idx + 1}.
                        </Text>
                        <Text className="text-[13px] font-mono text-slate-900 font-bold tracking-wider">
                          {code}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Nút sao chép toàn bộ danh sách mã */}
                <TouchableOpacity
                  onPress={handleCopyAllRecoveryCodes}
                  className={`w-full py-3 rounded-xl items-center justify-center flex-row mb-3 border ${
                    copiedCodes
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200'
                  }`}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={copiedCodes ? 'checkmark' : 'copy-outline'}
                    size={15}
                    color={copiedCodes ? '#059669' : COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className={`text-[13px] font-hanken-bold ${copiedCodes ? 'text-emerald-700' : 'text-primary'}`}
                  >
                    {copiedCodes
                      ? 'Copied 8 codes to clipboard'
                      : 'Copy All 8 Codes'}
                  </Text>
                </TouchableOpacity>

                {/* Nút hoàn tất */}
                <TouchableOpacity
                  onPress={handleFinish}
                  className="w-full py-3.5 bg-primary rounded-xl items-center justify-center mb-2"
                  activeOpacity={0.8}
                >
                  <Text className="text-[14px] font-hanken-bold text-white uppercase tracking-wider">
                    Complete Setup
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
