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
        err instanceof Error ? err.message : 'Không thể khởi tạo mã xác thực';
      setErrorMessage(msg);
      showErrorToast('Lỗi Khởi Tạo 2FA', msg);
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
    showSuccessToast('Đã Sao Chép', 'Khóa bí mật đã được lưu vào bộ nhớ tạm.');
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
        'Đã Sao Chép Khóa',
        'Mở Google Authenticator và dán mã khóa vừa sao chép.',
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
      setErrorMessage('Mã xác thực phải bao gồm đủ 6 chữ số');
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
        'Kích Hoạt Thành Công',
        'Vui lòng lưu lại danh sách mã khôi phục khẩn cấp.',
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Mã xác thực không chính xác hoặc đã hết hạn';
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
      `SMART LOCKER - MÃ KHÔI PHỤC DỰ PHÒNG 2FA:\n${formatted}\n(Mỗi mã chỉ sử dụng một lần)`,
    );
    setCopiedCodes(true);
    showSuccessToast(
      'Đã Sao Chép 8 Mã',
      'Danh sách mã khôi phục đã được lưu vào bộ nhớ tạm.',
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
        className="flex-1 justify-end bg-[#0E1013]/85"
      >
        <Pressable
          className="flex-1"
          onPress={step === 3 ? handleFinish : onClose}
        />

        <View
          className="bg-surface border-t border-outline rounded-t-[28px] overflow-hidden"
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
                        : 'bg-outline'
                  }`}
                />
              ))}
            </View>

            {/* Tiêu đề thanh thoát và nút đóng */}
            <View className="flex-row items-center justify-between pb-3 border-b border-outline/50">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-primary uppercase tracking-wider font-semibold">
                  Bước 0{step} / 03
                </Text>
                <Text className="text-[18px] font-hanken-extrabold text-white mt-0.5">
                  {step === 1 && 'Thiết lập Authenticator'}
                  {step === 2 && 'Xác thực mã kích hoạt'}
                  {step === 3 && 'Phiếu mã khôi phục'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={step === 3 ? handleFinish : onClose}
                className="w-8 h-8 rounded-full bg-surface-elevated items-center justify-center border border-outline"
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={16} color={COLORS.onSurfaceSubtle} />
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
                {/* Bộ chuyển đổi Tab cơ học */}
                <View className="flex-row bg-surface-elevated rounded-xl p-1 border border-outline w-full mb-4">
                  <TouchableOpacity
                    onPress={() => setActiveTab('qr')}
                    className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'qr' ? 'bg-surface-highlight border border-outline/80' : ''}`}
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold ${activeTab === 'qr' ? 'text-primary' : 'text-on-surface-variant'}`}
                    >
                      Quét mã QR
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setActiveTab('manual')}
                    className={`flex-1 py-2 rounded-lg items-center ${activeTab === 'manual' ? 'bg-surface-highlight border border-outline/80' : ''}`}
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`text-[13px] font-hanken-bold ${activeTab === 'manual' ? 'text-primary' : 'text-on-surface-variant'}`}
                    >
                      Khóa thiết lập
                    </Text>
                  </TouchableOpacity>
                </View>

                {loading ? (
                  <View className="py-12 items-center justify-center">
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text className="text-[12px] font-geist text-on-surface-subtle mt-3">
                      Đang tạo khóa bảo mật...
                    </Text>
                  </View>
                ) : activeTab === 'qr' ? (
                  <View className="items-center mb-5">
                    {/* Khung quét mã kèm 4 góc ngắm cơ khí */}
                    <View className="relative p-3 bg-white rounded-2xl border border-outline shadow-md">
                      <Image
                        source={{ uri: qrCodeDataUrl }}
                        style={{ width: 170, height: 170 }}
                        resizeMode="contain"
                      />
                    </View>
                    <Text className="text-[12px] font-geist text-on-surface-subtle mt-3 text-center">
                      Dùng thiết bị khác để quét mã qua Google Authenticator
                    </Text>
                  </View>
                ) : (
                  <View className="w-full mb-5">
                    {/* Bảng khóa bảo mật dạng Terminal Monospace */}
                    <View className="p-3.5 bg-surface-elevated rounded-xl border border-outline">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-[11px] font-geist text-on-surface-subtle uppercase tracking-wider">
                          Mã khóa thiết lập
                        </Text>
                        <TouchableOpacity
                          onPress={handleCopySecret}
                          className="flex-row items-center px-2 py-1 rounded bg-surface border border-outline"
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name="copy-outline"
                            size={12}
                            color={COLORS.primary}
                            style={{ marginRight: 4 }}
                          />
                          <Text className="text-[11px] font-geist-semibold text-primary">
                            Sao chép
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text
                        className="text-[15px] font-mono text-white font-bold tracking-widest text-center py-2 bg-surface rounded-lg border border-outline/50"
                        selectable
                      >
                        {formatSecretChunks(secret) || 'Đang tải...'}
                      </Text>
                    </View>

                    {/* Nút Deep Link trực tiếp sang app Authenticator */}
                    <TouchableOpacity
                      onPress={handleOpenAuthenticator}
                      className="mt-3 p-3 bg-surface-elevated rounded-xl border border-outline flex-row items-center justify-center"
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="open-outline"
                        size={15}
                        color={COLORS.primary}
                        style={{ marginRight: 6 }}
                      />
                      <Text className="text-[13px] font-hanken-bold text-white">
                        Mở trong Google Authenticator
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
                  <Text className="text-[14px] font-hanken-bold text-black uppercase tracking-wider">
                    Tiếp tục xác thực
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* BƯỚC 2: NHẬP MÃ 6 SỐ */}
            {step === 2 && (
              <View>
                <Text className="text-[13px] font-geist text-on-surface-variant text-center mb-4 leading-5">
                  Nhập mã 6 chữ số đang hiển thị trên ứng dụng xác thực của bạn.
                </Text>

                {/* Cụm ô số OTP cơ học */}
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
                      color={COLORS.onSurfaceSubtle}
                      style={{ marginRight: 4 }}
                    />
                    <Text className="text-[11px] font-geist text-on-surface-subtle">
                      Mã tự động làm mới sau mỗi 30 giây
                    </Text>
                  </View>

                  {errorMessage ? (
                    <Text className="text-[12px] font-geist text-error text-center mt-2">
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
                    <ActivityIndicator size="small" color="#000000" />
                  ) : (
                    <Text className="text-[14px] font-hanken-bold text-black uppercase tracking-wider">
                      Kích hoạt 2FA
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setStep(1)}
                  className="py-2.5 items-center"
                  activeOpacity={0.7}
                >
                  <Text className="text-[13px] font-geist text-on-surface-variant">
                    Quay lại bước trước
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* BƯỚC 3: PHIẾU MÃ KHÔI PHỤC DỰ PHÒNG */}
            {step === 3 && (
              <View>
                <Text className="text-[13px] font-geist text-on-surface-variant mb-4 leading-5">
                  Lưu lại 8 mã dự phòng này ở nơi an toàn. Mỗi mã chỉ dùng được 1 lần khi bạn mất quyền truy cập Authenticator.
                </Text>

                {/* Phiếu in kỹ thuật (Không dùng card lồng card) */}
                <View className="w-full bg-surface-elevated rounded-xl border border-outline p-4 mb-4">
                  <View className="flex-row items-center justify-between pb-2 mb-3 border-b border-outline/60">
                    <Text className="text-[11px] font-geist text-primary uppercase tracking-widest font-semibold">
                      Mã khôi phục khẩn cấp
                    </Text>
                    <Text className="text-[11px] font-mono text-on-surface-subtle">
                      8 mã dùng một lần
                    </Text>
                  </View>

                  {/* Lưới 2 cột số monospace thuần túy */}
                  <View className="flex-row flex-wrap justify-between">
                    {recoveryCodes.map((code, idx) => (
                      <View
                        key={idx}
                        className="w-[48%] py-1.5 flex-row items-center justify-between"
                      >
                        <Text className="text-[11px] font-mono text-on-surface-subtle">
                          0{idx + 1}.
                        </Text>
                        <Text className="text-[13px] font-mono text-white font-bold tracking-wider">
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
                      ? 'bg-success/15 border-success/40'
                      : 'bg-surface-elevated border-outline'
                  }`}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={copiedCodes ? 'checkmark' : 'copy-outline'}
                    size={15}
                    color={copiedCodes ? '#20C997' : COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className={`text-[13px] font-hanken-bold ${copiedCodes ? 'text-success' : 'text-primary'}`}
                  >
                    {copiedCodes
                      ? 'Đã sao chép 8 mã vào bộ nhớ tạm'
                      : 'Sao chép toàn bộ 8 mã'}
                  </Text>
                </TouchableOpacity>

                {/* Nút hoàn tất */}
                <TouchableOpacity
                  onPress={handleFinish}
                  className="w-full py-3.5 bg-primary rounded-xl items-center justify-center mb-2"
                  activeOpacity={0.8}
                >
                  <Text className="text-[14px] font-hanken-bold text-black uppercase tracking-wider">
                    Hoàn tất thiết lập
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
