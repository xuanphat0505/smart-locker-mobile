import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeNotification, safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import { userApi } from "@/apis/userApi";
import { evaluatePassword } from "@/utils/password";
import { BottomSheetModal, PasswordStrengthIndicator } from "@/components/molecules/common";
import { getServerMessage } from "@/apis/client";

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

// Hộp thoại đổi mật khẩu tài khoản cá nhân với giao diện chuẩn Industrial Basalt
export function ChangePasswordModal({
  visible,
  onClose,
}: ChangePasswordModalProps) {

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Đặt lại các trường nhập liệu về trạng thái trống
  const resetForm = useCallback(() => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  }, []);

  // Xử lý dọn dẹp form và ẩn bàn phím khi đóng hộp thoại hoàn toàn
  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    resetForm();
    onClose();
  }, [resetForm, onClose]);

  // Gửi yêu cầu cập nhật mật khẩu mới và kiểm tra tính hợp lệ dữ liệu
  const handleSubmitChangePassword = async () => {
    Keyboard.dismiss();
    setErrorMessage("");

    if (!currentPassword.trim()) {
      setErrorMessage("Please enter your current password");
      return;
    }

    const evaluation = evaluatePassword(newPassword, confirmPassword);
    if (!evaluation.isValid) {
      setErrorMessage("New password does not meet security requirements");
      return;
    }

    if (!evaluation.isMatching) {
      setErrorMessage("Passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      setErrorMessage("New password must be different from current password");
      return;
    }

    try {
      setLoading(true);
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      await userApi.changePassword({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      });

      safeNotification(Haptics.NotificationFeedbackType.Success);

      handleClose();

      Alert.alert(
        "Success",
        "Password changed successfully. Other device sessions have been securely revoked.",
        [{ text: "Done", style: "default" }],
      );
    } catch (error: any) {
      const serverMessage =
        getServerMessage(error) ||
        "Unable to change password. Please check your current password.";
      setErrorMessage(serverMessage);
      safeNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const isFormFilled =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleClose}
      title="Change Password"
      subtitle="Minimum 8 characters with numbers & uppercase"
      showCloseButton
      avoidKeyboard
      maxHeightClass="max-h-[88%]"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Ô nhập mật khẩu hiện tại */}
        <View className="mb-3">
          <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
            Current Password
          </Text>
          <View className="flex-row items-center bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12">
            <TextInput
              secureTextEntry={!showCurrentPassword}
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Enter current password"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[14px] font-geist text-slate-900 h-full"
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
                color={COLORS.onSurfaceVariant}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Ô nhập mật khẩu mới */}
        <View className="mb-3">
          <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
            New Password
          </Text>
          <View className="flex-row items-center bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12">
            <TextInput
              secureTextEntry={!showNewPassword}
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Enter new password"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[14px] font-geist text-slate-900 h-full"
            />
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowNewPassword(!showNewPassword)}
              className="p-1"
            >
              <Ionicons
                name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={COLORS.onSurfaceVariant}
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
          <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
            Confirm New Password
          </Text>
          <View className="flex-row items-center bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12">
            <TextInput
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Re-enter new password"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[14px] font-geist text-slate-900 h-full"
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
                color={COLORS.onSurfaceVariant}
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
              : "bg-slate-100 border border-slate-200"
          }`}
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.onPrimary} />
          ) : (
            <Text
              className={`text-[14px] font-hanken-bold ${
                isFormFilled ? "text-white" : "text-slate-400"
              }`}
            >
              Update Password
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </BottomSheetModal>
  );
}
