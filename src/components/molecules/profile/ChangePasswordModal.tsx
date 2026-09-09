import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/theme";
import { userApi } from "@/apis/userApi";
import { PasswordStrengthIndicator } from "@/components/molecules/common";
import { evaluatePassword } from "@/utils/password";

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

// Hộp thoại đổi mật khẩu tài khoản cá nhân với giao diện chuẩn Industrial Basalt
export function ChangePasswordModal({
  visible,
  onClose,
}: ChangePasswordModalProps) {
  const insets = useSafeAreaInsets();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Đặt lại các trường nhập liệu về trạng thái trống
  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // Đóng hộp thoại và dọn dẹp dữ liệu nhập dở
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Gửi yêu cầu cập nhật mật khẩu mới và kiểm tra tính hợp lệ dữ liệu
  const handleSubmitChangePassword = async () => {
    Keyboard.dismiss();
    setErrorMessage("");

    if (!currentPassword.trim()) {
      setErrorMessage("Vui lòng nhập mật khẩu hiện tại");
      return;
    }

    const evaluation = evaluatePassword(newPassword, confirmPassword);
    if (!evaluation.isValid) {
      setErrorMessage("Mật khẩu mới chưa đáp ứng đủ các tiêu chuẩn bảo mật");
      return;
    }

    if (!evaluation.isMatching) {
      setErrorMessage("Mật khẩu xác nhận chưa trùng khớp");
      return;
    }

    if (currentPassword === newPassword) {
      setErrorMessage("Mật khẩu mới không được trùng với mật khẩu hiện tại");
      return;
    }

    try {
      setLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await userApi.changePassword({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      });

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      handleClose();

      Alert.alert(
        "Thành công",
        "Đổi mật khẩu thành công. Các phiên đăng nhập trên thiết bị khác đã được thu hồi an toàn.",
        [{ text: "Đóng", style: "default" }],
      );
    } catch (error: any) {
      const serverMessage =
        error?.response?.data?.message ||
        "Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu hiện tại.";
      setErrorMessage(serverMessage);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  const isFormFilled =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0;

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
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
        >
          <Pressable
            className="bg-surface-elevated rounded-t-3xl border-t border-outline px-5 pt-3 max-h-[90%]"
            style={{ paddingBottom: Math.max(insets.bottom, 24) }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Thanh gạt trang trí */}
            <View className="w-10 h-1 bg-outline rounded-full mx-auto mb-4" />

            {/* Header tiêu đề và nút đóng */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1 mr-3">
                <Text className="text-[18px] font-hanken-extrabold text-white">
                  Đổi mật khẩu
                </Text>
                <Text className="text-[12px] font-geist text-on-surface-variant mt-0.5">
                  Tối thiểu 8 ký tự, gồm số và chữ hoa
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleClose}
                className="w-8 h-8 rounded-full bg-surface items-center justify-center border border-outline"
              >
                <Ionicons
                  name="close"
                  size={16}
                  color={COLORS.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets={true}
            >
              {/* Ô nhập mật khẩu hiện tại */}
              <View className="mb-3">
                <Text className="text-[12px] font-geist text-on-surface-variant mb-1.5">
                  Mật khẩu hiện tại
                </Text>
                <View className="flex-row items-center bg-surface rounded-xl border border-outline px-3.5 h-12">
                  <TextInput
                    secureTextEntry={!showCurrentPassword}
                    value={currentPassword}
                    onChangeText={(text) => {
                      setCurrentPassword(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Nhập mật khẩu đang sử dụng"
                    placeholderTextColor={COLORS.onSurfaceSubtle}
                    className="flex-1 text-[14px] font-geist text-white h-full"
                  />
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="p-1"
                  >
                    <Ionicons
                      name={
                        showCurrentPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={18}
                      color={COLORS.onSurfaceSubtle}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Ô nhập mật khẩu mới */}
              <View className="mb-3">
                <Text className="text-[12px] font-geist text-on-surface-variant mb-1.5">
                  Mật khẩu mới
                </Text>
                <View className="flex-row items-center bg-surface rounded-xl border border-outline px-3.5 h-12">
                  <TextInput
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={(text) => {
                      setNewPassword(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Nhập mật khẩu mới"
                    placeholderTextColor={COLORS.onSurfaceSubtle}
                    className="flex-1 text-[14px] font-geist text-white h-full"
                  />
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    className="p-1"
                  >
                    <Ionicons
                      name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color={COLORS.onSurfaceSubtle}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Thước đo độ mạnh mật khẩu */}
              {newPassword.length > 0 && (
                <View className="mb-3">
                  <PasswordStrengthIndicator
                    password={newPassword}
                    confirmPassword={confirmPassword}
                    showMatchingStatus={false}
                  />
                </View>
              )}

              {/* Ô xác nhận mật khẩu mới */}
              <View className="mb-4">
                <Text className="text-[12px] font-geist text-on-surface-variant mb-1.5">
                  Xác nhận mật khẩu mới
                </Text>
                <View className="flex-row items-center bg-surface rounded-xl border border-outline px-3.5 h-12">
                  <TextInput
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={(text) => {
                      setConfirmPassword(text);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Nhập lại mật khẩu mới"
                    placeholderTextColor={COLORS.onSurfaceSubtle}
                    className="flex-1 text-[14px] font-geist text-white h-full"
                  />
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="p-1"
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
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
                    color={COLORS.error}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-[12px] font-geist text-error flex-1">
                    {errorMessage}
                  </Text>
                </View>
              )}

              {/* Nút gửi cập nhật mật khẩu */}
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={loading || !isFormFilled}
                onPress={handleSubmitChangePassword}
                className={`py-3.5 rounded-xl items-center justify-center mb-2 ${
                  isFormFilled && !loading
                    ? "bg-primary"
                    : "bg-surface border border-outline"
                }`}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text
                    className={`text-[14px] font-hanken-bold ${
                      isFormFilled ? "text-white" : "text-on-surface-subtle"
                    }`}
                  >
                    Cập nhật mật khẩu
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
