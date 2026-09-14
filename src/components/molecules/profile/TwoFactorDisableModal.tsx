import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { authApi } from '@/apis/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import { showSuccessToast, showErrorToast } from '@/config/toastConfig';

interface TwoFactorDisableModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Hộp thoại xác nhận hủy tính năng xác thực hai bước chuẩn phong cách phần cứng công nghiệp
export function TwoFactorDisableModal({
  visible,
  onClose,
  onSuccess,
}: TwoFactorDisableModalProps) {
  const insets = useSafeAreaInsets();
  const updateTwoFactorStatus = useAuthStore(
    (state) => state.updateTwoFactorStatus,
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Làm sạch dữ liệu trường mật khẩu trong hộp thoại
  const resetForm = () => {
    setCurrentPassword('');
    setShowPassword(false);
    setErrorMessage('');
  };

  // Đóng hộp thoại và dọn dẹp form
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Gửi yêu cầu vô hiệu hóa 2FA lên máy chủ
  const handleSubmitDisable = async () => {
    Keyboard.dismiss();
    setErrorMessage('');

    if (!currentPassword.trim()) {
      setErrorMessage('Please enter your account password to confirm');
      return;
    }

    try {
      setLoading(true);
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}

      await authApi.turnOff2fa({
        currentPassword: currentPassword.trim(),
      });

      updateTwoFactorStatus(false);

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      showSuccessToast(
        '2FA Disabled',
        'Two-Factor Authentication has been disabled.',
      );
      resetForm();
      onSuccess();
      onClose();
    } catch (error: any) {
      const serverMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to disable 2FA. Please verify your password.';
      setErrorMessage(serverMessage);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
      showErrorToast('Disable 2FA Failed', serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable
        className="flex-1 bg-black/60 justify-end"
        onPress={handleClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        >
          <Pressable
            className="bg-white border-t border-slate-100 rounded-t-[28px] px-6 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom + 16, 24) }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Thanh gạt trang trí đỉnh modal */}
            <View className="items-center pb-2">
              <View className="w-10 h-1 rounded-full bg-slate-200" />
            </View>

            {/* Tiêu đề dứt khoát không dùng icon tròn trang trí */}
            <View className="flex-row items-center justify-between pt-2 pb-4 border-b border-slate-100 mb-4">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-red-600 uppercase tracking-wider font-semibold">
                  Security Warning
                </Text>
                <Text className="text-[18px] font-hanken-extrabold text-slate-900 mt-0.5">
                  Disable Two-Factor Auth
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleClose}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200"
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Khối cảnh báo dạng dải viền cơ khí sắc nét */}
            <View className="mb-4 p-3.5 bg-red-50 border-l-4 border-l-red-500 rounded-r-xl">
              <Text className="text-[13px] font-geist text-red-700 leading-5">
                Disabling 2FA allows signing in and opening locker compartments with password only. Anyone with your password can access your account.
              </Text>
            </View>

            {/* Ô nhập mật khẩu hiện tại */}
            <View className="mb-4">
              <Text className="text-[11px] font-geist text-slate-500 mb-1.5 uppercase tracking-wider">
                Account Password
              </Text>
              <View className="flex-row items-center bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12">
                <TextInput
                  secureTextEntry={!showPassword}
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Enter password to confirm"
                  placeholderTextColor="#94A3B8"
                  className="flex-1 text-[14px] font-geist text-slate-900 h-full"
                  autoFocus
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setShowPassword(!showPassword)}
                  className="p-1"
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Thông báo lỗi nếu có */}
            {!!errorMessage && (
              <View className="flex-row items-center mb-4 px-1">
                <Ionicons
                  name="alert-circle-outline"
                  size={15}
                  color="#EF4444"
                  style={{ marginRight: 6 }}
                />
                <Text className="text-[12px] font-geist text-red-600 flex-1">
                  {errorMessage}
                </Text>
              </View>
            )}

            {/* Nút hành động */}
            <View className="flex-row space-x-3">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleClose}
                className="flex-1 py-3.5 rounded-xl items-center justify-center bg-slate-100 border border-slate-200 mr-2"
              >
                <Text className="text-[14px] font-hanken-bold text-slate-700">
                  Keep 2FA Enabled
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={loading || !currentPassword.trim()}
                onPress={handleSubmitDisable}
                className={`flex-1 py-3.5 rounded-xl items-center justify-center ml-2 ${
                  loading || !currentPassword.trim()
                    ? 'bg-red-400'
                    : 'bg-red-600'
                }`}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-[14px] font-hanken-bold text-white">
                    Confirm Disable
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
