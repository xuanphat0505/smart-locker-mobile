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
      setErrorMessage('Vui lòng nhập mật khẩu tài khoản để xác nhận');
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
        'Đã Tắt 2FA',
        'Tính năng xác thực 2 bước đã được hủy kích hoạt.',
      );
      resetForm();
      onSuccess();
      onClose();
    } catch (error: any) {
      const serverMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Không thể tắt 2FA. Vui lòng kiểm tra lại mật khẩu.';
      setErrorMessage(serverMessage);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
      showErrorToast('Lỗi Tắt 2FA', serverMessage);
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
        className="flex-1 bg-[#0E1013]/85 justify-end"
        onPress={handleClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        >
          <Pressable
            className="bg-surface border-t border-outline rounded-t-[28px] px-6 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom + 16, 24) }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Thanh gạt trang trí đỉnh modal */}
            <View className="items-center pb-2">
              <View className="w-10 h-1 rounded-full bg-outline" />
            </View>

            {/* Tiêu đề dứt khoát không dùng icon tròn trang trí */}
            <View className="flex-row items-center justify-between pt-2 pb-4 border-b border-outline/50 mb-4">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-error uppercase tracking-wider font-semibold">
                  Cảnh báo an toàn
                </Text>
                <Text className="text-[18px] font-hanken-extrabold text-white mt-0.5">
                  Tắt xác thực 2 bước
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleClose}
                className="w-8 h-8 rounded-full bg-surface-elevated items-center justify-center border border-outline"
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={16} color={COLORS.onSurfaceSubtle} />
              </TouchableOpacity>
            </View>

            {/* Khối cảnh báo dạng dải viền cơ khí sắc nét */}
            <View className="mb-4 p-3.5 bg-error/10 border-l-2 border-l-error rounded-r-xl">
              <Text className="text-[13px] font-geist text-[#F87171] leading-5">
                Hủy 2FA sẽ cho phép đăng nhập và kích hoạt mở ô tủ chỉ bằng mật khẩu đơn. Bất kỳ ai biết mật khẩu đều có thể truy cập tài khoản của bạn.
              </Text>
            </View>

            {/* Ô nhập mật khẩu hiện tại */}
            <View className="mb-4">
              <Text className="text-[11px] font-geist text-on-surface-subtle mb-1.5 uppercase tracking-wider">
                Mật khẩu tài khoản
              </Text>
              <View className="flex-row items-center bg-surface-elevated rounded-xl border border-outline px-3.5 h-12">
                <TextInput
                  secureTextEntry={!showPassword}
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Nhập mật khẩu để xác nhận"
                  placeholderTextColor={COLORS.onSurfaceSubtle}
                  className="flex-1 text-[14px] font-geist text-white h-full"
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
                    color={COLORS.onSurfaceSubtle}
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
                <Text className="text-[12px] font-geist text-error flex-1">
                  {errorMessage}
                </Text>
              </View>
            )}

            {/* Nút hành động */}
            <View className="flex-row space-x-3">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleClose}
                className="flex-1 py-3.5 rounded-xl items-center justify-center bg-surface-elevated border border-outline mr-2"
              >
                <Text className="text-[14px] font-hanken-bold text-white">
                  Giữ lại 2FA
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={loading || !currentPassword.trim()}
                onPress={handleSubmitDisable}
                className={`flex-1 py-3.5 rounded-xl items-center justify-center ml-2 ${
                  loading || !currentPassword.trim()
                    ? 'bg-error/35'
                    : 'bg-error'
                }`}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-[14px] font-hanken-bold text-white">
                    Xác nhận tắt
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
