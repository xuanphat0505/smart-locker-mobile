import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import { COLORS } from "@/constants/theme";
import { userApi } from "@/apis/userApi";
import { PasswordStrengthIndicator } from "@/components/molecules/common";
import { evaluatePassword } from "@/utils/password";

const STORAGE_KEY_2FA = "SMART_LOCKER_SEC_2FA";
const STORAGE_KEY_BIOMETRIC_LOCKER = "SMART_LOCKER_SEC_BIOMETRIC_LOCKER";

// Khối mở rộng cài đặt bảo mật hiển thị trực tiếp bên dưới mục menu Bảo mật
export function SecurityAccordionContent() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricLockerEnabled, setBiometricLockerEnabled] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Tải trạng thái cài đặt các công tắc bảo mật đã lưu từ bộ nhớ an toàn
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored2FA = await SecureStore.getItemAsync(STORAGE_KEY_2FA);
        if (stored2FA !== null) {
          setTwoFactorEnabled(stored2FA === "true");
        }
        const storedBio = await SecureStore.getItemAsync(
          STORAGE_KEY_BIOMETRIC_LOCKER,
        );
        if (storedBio !== null) {
          setBiometricLockerEnabled(storedBio === "true");
        }
      } catch {}
    };
    loadSettings();
  }, []);

  // Xử lý bật tắt xác thực hai bước kèm lưu cấu hình và phản hồi rung
  const handleToggle2FA = async (value: boolean) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setTwoFactorEnabled(value);
    try {
      await SecureStore.setItemAsync(STORAGE_KEY_2FA, String(value));
    } catch {}
  };

  // Xử lý bật tắt xác nhận bảo vệ thao tác mở tủ từ xa
  const handleToggleBiometricLocker = async (value: boolean) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setBiometricLockerEnabled(value);
    try {
      await SecureStore.setItemAsync(
        STORAGE_KEY_BIOMETRIC_LOCKER,
        String(value),
      );
    } catch {}
  };

  // Xử lý gửi yêu cầu thay đổi mật khẩu và kiểm tra tính hợp lệ của dữ liệu
  const handleSubmitChangePassword = async () => {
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

      Alert.alert(
        "Thành công",
        "Đổi mật khẩu thành công. Các phiên đăng nhập trên thiết bị khác đã được thu hồi an toàn.",
        [{ text: "Đóng", style: "default" }],
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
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
    <View className="bg-surface/50 border-t border-outline/40 px-4 pt-3 pb-4">
      {/* Nhóm 1: Các tùy chọn công tắc an toàn */}
      <View className="mb-4">
        {/* Toggle Xác thực 2 bước */}
        <View className="flex-row items-center justify-between py-2.5 border-b border-outline/30">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center mb-0.5">
              <Ionicons
                name="shield-checkmark-outline"
                size={15}
                color={COLORS.primary}
                style={{ marginRight: 6 }}
              />
              <Text className="text-[13px] font-hanken-bold text-white">
                Xác thực 2 bước (2FA)
              </Text>
            </View>
            <Text className="text-[11px] font-geist text-on-surface-subtle leading-[15px]">
              Yêu cầu mã OTP xác nhận khi đăng nhập trên thiết bị mới
            </Text>
          </View>

          <Switch
            value={twoFactorEnabled}
            onValueChange={handleToggle2FA}
            trackColor={{
              false: COLORS.surfaceElevated,
              true: COLORS.primary,
            }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Toggle Bảo vệ khi mở tủ */}
        <View className="flex-row items-center justify-between py-2.5">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center mb-0.5">
              <Ionicons
                name="lock-closed-outline"
                size={15}
                color={COLORS.primary}
                style={{ marginRight: 6 }}
              />
              <Text className="text-[13px] font-hanken-bold text-white">
                Bảo vệ khi mở tủ
              </Text>
            </View>
            <Text className="text-[11px] font-geist text-on-surface-subtle leading-[15px]">
              Xác nhận an toàn trước khi kích hoạt lệnh mở chốt từ xa
            </Text>
          </View>

          <Switch
            value={biometricLockerEnabled}
            onValueChange={handleToggleBiometricLocker}
            trackColor={{
              false: COLORS.surfaceElevated,
              true: COLORS.primary,
            }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Nhóm 2: Form Đổi mật khẩu tài khoản trực tiếp */}
      <View className="pt-3 border-t border-outline/40">
        <View className="flex-row items-center mb-3">
          <Ionicons
            name="key-outline"
            size={15}
            color={COLORS.primary}
            style={{ marginRight: 6 }}
          />
          <Text className="text-[13px] font-hanken-extrabold text-white">
            Đổi mật khẩu tài khoản
          </Text>
        </View>

        {/* Ô nhập mật khẩu hiện tại */}
        <View className="mb-2.5">
          <Text className="text-[11px] font-geist text-on-surface-variant mb-1">
            Mật khẩu hiện tại
          </Text>
          <View className="flex-row items-center bg-surface-elevated rounded-xl border border-outline px-3 h-11">
            <TextInput
              secureTextEntry={!showCurrentPassword}
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Nhập mật khẩu đang dùng"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[13px] font-geist text-white h-full"
            />
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              className="p-1"
            >
              <Ionicons
                name={showCurrentPassword ? "eye-off-outline" : "eye-outline"}
                size={17}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Ô nhập mật khẩu mới */}
        <View className="mb-2.5">
          <Text className="text-[11px] font-geist text-on-surface-variant mb-1">
            Mật khẩu mới
          </Text>
          <View className="flex-row items-center bg-surface-elevated rounded-xl border border-outline px-3 h-11">
            <TextInput
              secureTextEntry={!showNewPassword}
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Tối thiểu 8 ký tự, có số và chữ hoa"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[13px] font-geist text-white h-full"
            />
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowNewPassword(!showNewPassword)}
              className="p-1"
            >
              <Ionicons
                name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                size={17}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Thước đo độ mạnh mật khẩu trực quan */}
        {newPassword.length > 0 && (
          <View className="mb-2.5">
            <PasswordStrengthIndicator
              password={newPassword}
              confirmPassword={confirmPassword}
              showMatchingStatus={false}
            />
          </View>
        )}

        {/* Ô xác nhận mật khẩu mới */}
        <View className="mb-3">
          <Text className="text-[11px] font-geist text-on-surface-variant mb-1">
            Xác nhận mật khẩu mới
          </Text>
          <View className="flex-row items-center bg-surface-elevated rounded-xl border border-outline px-3 h-11">
            <TextInput
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errorMessage) setErrorMessage("");
              }}
              placeholder="Nhập lại mật khẩu mới"
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="flex-1 text-[13px] font-geist text-white h-full"
            />
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              className="p-1"
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={17}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Thông báo lỗi nếu có */}
        {!!errorMessage && (
          <View className="flex-row items-center mb-3 px-1">
            <Ionicons
              name="alert-circle-outline"
              size={14}
              color={COLORS.error}
              style={{ marginRight: 6 }}
            />
            <Text className="text-[11px] font-geist text-error flex-1">
              {errorMessage}
            </Text>
          </View>
        )}

        {/* Nút gửi cập nhật mật khẩu */}
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={loading || !isFormFilled}
          onPress={handleSubmitChangePassword}
          className={`py-2.5 rounded-xl items-center justify-center ${
            isFormFilled && !loading
              ? "bg-primary"
              : "bg-surface-elevated border border-outline"
          }`}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text
              className={`text-[13px] font-hanken-bold ${
                isFormFilled ? "text-white" : "text-on-surface-subtle"
              }`}
            >
              Cập nhật mật khẩu
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
