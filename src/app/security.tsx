import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import {
  ChangePasswordModal,
  TwoFactorSetupModal,
  TwoFactorDisableModal,
} from "@/components/molecules/profile";
import { FacePoseScanner } from "@/components/organisms";
import { useAuthStore } from "@/store/useAuthStore";
import { aiApi } from "@/apis";
import {
  checkBiometricSupport,
  authenticateWithFingerprint,
  getBiometricLockerProtection,
  setBiometricLockerProtection,
} from "@/utils/biometricAuth";
import { getServerMessage } from "@/apis/client";

// Màn hình quản lý trung tâm cài đặt bảo mật và phiên đăng nhập của người dùng
export default function SecurityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const fetchProfile = useAuthStore((state) => state.fetchProfile);
  const updateFaceAuthStatus = useAuthStore(
    (state) => state.updateFaceAuthStatus,
  );

  const twoFactorEnabled = Boolean(user.twoFactorEnabled);
  const [biometricLockerEnabled, setBiometricLockerEnabled] = useState(false);
  const [isChangePasswordVisible, setIsChangePasswordVisible] = useState(false);
  const [is2FaSetupVisible, setIs2FaSetupVisible] = useState(false);
  const [is2FaDisableVisible, setIs2FaDisableVisible] = useState(false);
  const [isFaceScanVisible, setIsFaceScanVisible] = useState(false);
  const [isEnrollingFace, setIsEnrollingFace] = useState(false);
  const [isRemovingFace, setIsRemovingFace] = useState(false);

  // Tải cấu hình công tắc bảo vệ mở tủ và đồng bộ hồ sơ người dùng mới nhất từ máy chủ
  useEffect(() => {
    fetchProfile().catch(() => {});
    const loadSettings = async () => {
      const isEnabled = await getBiometricLockerProtection();
      setBiometricLockerEnabled(isEnabled);
    };
    loadSettings();
  }, [fetchProfile]);

  // Xử lý mở hộp thoại kích hoạt hoặc vô hiệu hóa xác thực hai bước
  const handleToggle2FA = (targetState: boolean) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    if (targetState) {
      setIs2FaSetupVisible(true);
    } else {
      setIs2FaDisableVisible(true);
    }
  };

  // Xử lý bật tắt bảo vệ an toàn khi kích hoạt mở tủ bằng vân tay
  const handleToggleBiometricLocker = async (targetState: boolean) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);

    if (!targetState) {
      setBiometricLockerEnabled(false);
      await setBiometricLockerProtection(false);
      return;
    }

    const support = await checkBiometricSupport();
    if (!support.hasHardware) {
      Alert.alert(
        "Biometrics Unsupported",
        "This device does not have biometric hardware.",
      );
      return;
    }

    if (!support.isEnrolled) {
      Alert.alert(
        "No Fingerprint Enrolled",
        "Please enroll a fingerprint in your device settings before enabling this protection.",
      );
      return;
    }

    const success = await authenticateWithFingerprint(
      "Verify fingerprint to enable unlock protection",
    );

    if (success) {
      setBiometricLockerEnabled(true);
      await setBiometricLockerProtection(true);
      safeNotification(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Protection Enabled",
        "Fingerprint unlock protection is now active.",
      );
    } else {
      setBiometricLockerEnabled(false);
      safeNotification(Haptics.NotificationFeedbackType.Warning);
    }
  };

  // Mở hộp thoại đổi mật khẩu tài khoản cá nhân
  const handleOpenChangePassword = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setIsChangePasswordVisible(true);
  };

  // Xử lý nạp ảnh khuôn mặt chính diện và cập nhật Face ID lên máy chủ
  const handleUpdateFaceId = async (faceImageBase64: string) => {
    setIsEnrollingFace(true);
    try {
      const result = await aiApi.enrollFace(faceImageBase64);
      updateFaceAuthStatus(true, result.enrolledAt);
      safeNotification(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Success",
        "Face ID biometric data has been updated successfully!",
      );
      setIsFaceScanVisible(false);
    } catch (err: any) {
      const msg =
        getServerMessage(err) ||
        err?.message ||
        "Face ID enrollment failed. Please try again.";
      Alert.alert("Face ID Error", msg);
    } finally {
      setIsEnrollingFace(false);
    }
  };

  // Gọi máy chủ xóa dữ liệu Face ID rồi cập nhật trạng thái cục bộ về chưa thiết lập
  const removeFaceId = async () => {
    setIsRemovingFace(true);
    try {
      await aiApi.removeFace();
      updateFaceAuthStatus(false);
      safeNotification(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Removed", "Your Face ID data has been deleted.");
    } catch (err: any) {
      const msg =
        getServerMessage(err) ||
        err?.message ||
        "Could not remove Face ID. Please try again.";
      Alert.alert("Face ID Error", msg);
    } finally {
      setIsRemovingFace(false);
    }
  };

  // Hỏi xác nhận trước khi xóa vì sau đó phải quét lại khuôn mặt mới mở tủ bằng Face ID được
  const handleRemoveFaceId = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Remove Face ID?",
      "Your facial data will be deleted. You will need to scan again to unlock lockers with your face.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: removeFaceId },
      ],
    );
  };

  // Trở về màn hình trước kèm phản hồi rung nhẹ
  const handleBack = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header thanh điều hướng đỉnh */}
      <View className="flex-row items-center px-4 mb-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleBack}
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 mr-3"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="text-[20px] font-hanken-extrabold text-slate-900">
          Account Security
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom + 24, 40),
        }}
      >
        {/* Nhóm 1: Mật khẩu đăng nhập */}
        <View className="mb-6">
          <Text className="text-[12px] font-geist text-slate-400 uppercase tracking-wider mb-2.5 px-1">
            Login Credentials
          </Text>

          <View className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleOpenChangePassword}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center flex-1 mr-3">
                <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center mr-3.5 border border-primary/20">
                  <Ionicons
                    name="key-outline"
                    size={17}
                    color={COLORS.primary}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Change Password
                  </Text>
                  <Text className="text-[12px] font-geist text-slate-500 mt-0.5">
                    Update periodically to protect your account and lockers
                  </Text>
                </View>
              </View>

              <Ionicons name="chevron-forward" size={16} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nhóm 2: Phương thức xác thực & Bảo vệ */}
        <View className="mb-6">
          <Text className="text-[12px] font-geist text-slate-400 uppercase tracking-wider mb-2.5 px-1">
            Security & Protection
          </Text>

          <View className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Hàng cấu hình Face ID Mở Tủ Thông Minh */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setIsFaceScanVisible(true)}
              className="flex-row items-center justify-between p-4 border-b border-slate-100"
            >
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-1">
                  <Ionicons
                    name="scan-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Smart Locker Face ID
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-slate-500 leading-[16px]">
                  {user.faceAuth?.enabled
                    ? `Active (Updated: ${
                        user.faceAuth.enrolledAt
                          ? new Date(
                              user.faceAuth.enrolledAt,
                            ).toLocaleDateString("vi-VN")
                          : "Enrolled"
                      })`
                    : "Set up facial recognition to unlock smart locker"}
                </Text>
              </View>

              <View className="flex-row items-center">
                <View
                  className={`px-2.5 py-1 rounded-full mr-1.5 ${
                    user.faceAuth?.enabled
                      ? "bg-emerald-50 border border-emerald-200"
                      : "bg-amber-50 border border-amber-200"
                  }`}
                >
                  <Text
                    className={`text-[11px] font-hanken-bold ${
                      user.faceAuth?.enabled
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {user.faceAuth?.enabled ? "Active" : "Not Set"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.onSurfaceVariant} />
              </View>
            </TouchableOpacity>

            {/* Hàng xóa dữ liệu Face ID, chỉ hiện khi đã đăng ký */}
            {user.faceAuth?.enabled && (
              <TouchableOpacity
                activeOpacity={0.75}
                disabled={isRemovingFace}
                onPress={handleRemoveFaceId}
                className="flex-row items-center p-4 border-b border-slate-100"
              >
                <Ionicons
                  name="trash-outline"
                  size={16}
                  color="#DC2626"
                  style={{ marginRight: 8 }}
                />
                <Text className="text-[14px] font-hanken-bold text-red-600">
                  {isRemovingFace ? "Removing..." : "Remove Face ID data"}
                </Text>
              </TouchableOpacity>
            )}

            {/* Hàng cấu hình Xác thực 2 bước (2FA) */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleToggle2FA(!twoFactorEnabled)}
              className="flex-row items-center justify-between p-4 border-b border-slate-100"
            >
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-1">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Two-Factor Authentication (2FA)
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-slate-500 leading-[16px]">
                  Require verification code when signing in on a new device
                </Text>
              </View>

              <View pointerEvents="none">
                <Switch
                  value={twoFactorEnabled}
                  trackColor={{
                    false: "#E2E8F0",
                    true: COLORS.primary,
                  }}
                  thumbColor={COLORS.onPrimary}
                />
              </View>
            </TouchableOpacity>

            {/* Toggle Bảo vệ mở tủ bằng vân tay */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleToggleBiometricLocker(!biometricLockerEnabled)}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-1">
                  <Ionicons
                    name="finger-print-outline"
                    size={17}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Fingerprint Unlock Protection
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-slate-500 leading-[16px]">
                  Require fingerprint verification before remote locker unlock
                </Text>
              </View>

              <View pointerEvents="none">
                <Switch
                  value={biometricLockerEnabled}
                  trackColor={{
                    false: "#E2E8F0",
                    true: COLORS.primary,
                  }}
                  thumbColor={COLORS.onPrimary}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nhóm 3: Thông tin an toàn phiên làm việc */}
        <View className="bg-white rounded-2xl border border-slate-200 p-4 flex-row items-start">
          <Ionicons
            name="phone-portrait-outline"
            size={18}
            color={COLORS.onSurfaceVariant}
            style={{ marginTop: 2, marginRight: 10 }}
          />
          <View className="flex-1">
            <Text className="text-[13px] font-hanken-bold text-slate-900 mb-1">
              This Device is Active
            </Text>
            <Text className="text-[11px] font-geist text-slate-500 leading-[16px]">
              Your session is secured with JWT encryption. When you change your
              password, sessions on other devices are automatically revoked.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Hộp thoại đổi mật khẩu Bottom Sheet */}
      <ChangePasswordModal
        visible={isChangePasswordVisible}
        onClose={() => setIsChangePasswordVisible(false)}
      />

      {/* Hộp thoại thiết lập xác thực 2 bước (2FA) */}
      <TwoFactorSetupModal
        visible={is2FaSetupVisible}
        onClose={() => setIs2FaSetupVisible(false)}
        onSuccess={() => setIs2FaSetupVisible(false)}
      />

      {/* Hộp thoại hủy kích hoạt xác thực 2 bước (2FA) */}
      <TwoFactorDisableModal
        visible={is2FaDisableVisible}
        onClose={() => setIs2FaDisableVisible(false)}
        onSuccess={() => setIs2FaDisableVisible(false)}
      />

      {/* Modal quét khuôn mặt 3 góc cập nhật Face ID */}
      <Modal
        visible={isFaceScanVisible}
        animationType="slide"
        onRequestClose={() => setIsFaceScanVisible(false)}
      >
        <FacePoseScanner
          mode="security"
          isSubmitting={isEnrollingFace}
          onComplete={handleUpdateFaceId}
          onCancel={() => setIsFaceScanVisible(false)}
        />
      </Modal>
    </View>
  );
}
