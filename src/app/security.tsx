import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import { COLORS } from "@/constants/theme";
import {
  ChangePasswordModal,
  TwoFactorSetupModal,
  TwoFactorDisableModal,
} from "@/components/molecules/profile";
import { useAuthStore } from "@/store/useAuthStore";

const STORAGE_KEY_BIOMETRIC_LOCKER = "SMART_LOCKER_SEC_BIOMETRIC_LOCKER";

// Màn hình quản lý trung tâm cài đặt bảo mật và phiên đăng nhập của người dùng
export default function SecurityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const fetchProfile = useAuthStore((state) => state.fetchProfile);

  const twoFactorEnabled = Boolean(user.twoFactorEnabled);
  const [biometricLockerEnabled, setBiometricLockerEnabled] = useState(true);
  const [isChangePasswordVisible, setIsChangePasswordVisible] = useState(false);
  const [is2FaSetupVisible, setIs2FaSetupVisible] = useState(false);
  const [is2FaDisableVisible, setIs2FaDisableVisible] = useState(false);

  // Tải cấu hình công tắc bảo vệ mở tủ và đồng bộ hồ sơ người dùng mới nhất từ máy chủ
  useEffect(() => {
    fetchProfile().catch(() => {});
    const loadSettings = async () => {
      try {
        const storedBio = await SecureStore.getItemAsync(
          STORAGE_KEY_BIOMETRIC_LOCKER,
        );
        if (storedBio !== null) {
          setBiometricLockerEnabled(storedBio === "true");
        }
      } catch {}
    };
    loadSettings();
  }, [fetchProfile]);

  // Xử lý mở hộp thoại kích hoạt hoặc vô hiệu hóa xác thực hai bước
  const handleToggle2FA = (targetState: boolean) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    if (targetState) {
      setIs2FaSetupVisible(true);
    } else {
      setIs2FaDisableVisible(true);
    }
  };

  // Xử lý bật tắt bảo vệ an toàn khi kích hoạt mở tủ từ xa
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

  // Mở hộp thoại đổi mật khẩu tài khoản cá nhân
  const handleOpenChangePassword = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setIsChangePasswordVisible(true);
  };

  // Trở về màn hình trước kèm phản hồi rung nhẹ
  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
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
          className="w-10 h-10 rounded-full bg-surface items-center justify-center border border-outline mr-3"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <Text className="text-[20px] font-hanken-extrabold text-white">
          Bảo mật tài khoản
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
          <Text className="text-[12px] font-geist text-on-surface-subtle uppercase tracking-wider mb-2.5 px-1">
            Mật khẩu đăng nhập
          </Text>

          <View className="bg-surface-elevated rounded-2xl border border-outline overflow-hidden">
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleOpenChangePassword}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center flex-1 mr-3">
                <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center mr-3.5 border border-primary/20">
                  <Ionicons name="key-outline" size={17} color={COLORS.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-hanken-bold text-white">
                    Đổi mật khẩu
                  </Text>
                  <Text className="text-[12px] font-geist text-on-surface-variant mt-0.5">
                    Cập nhật định kỳ để bảo vệ tài khoản và ô tủ
                  </Text>
                </View>
              </View>

              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nhóm 2: Phương thức xác thực & Bảo vệ */}
        <View className="mb-6">
          <Text className="text-[12px] font-geist text-on-surface-subtle uppercase tracking-wider mb-2.5 px-1">
            Phương thức bảo vệ
          </Text>

          <View className="bg-surface-elevated rounded-2xl border border-outline overflow-hidden">
            {/* Hàng cấu hình Xác thực 2 bước (2FA) */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleToggle2FA(!twoFactorEnabled)}
              className="flex-row items-center justify-between p-4 border-b border-outline/50"
            >
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-1">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-white">
                    Xác thực 2 bước (2FA)
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-on-surface-variant leading-[16px]">
                  Yêu cầu mã OTP xác thực khi đăng nhập trên thiết bị mới
                </Text>
              </View>

              <View pointerEvents="none">
                <Switch
                  value={twoFactorEnabled}
                  trackColor={{
                    false: COLORS.surfaceHighlight,
                    true: COLORS.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </TouchableOpacity>

            {/* Toggle Bảo vệ khi mở tủ */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-1">
                  <Ionicons
                    name="lock-closed-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-white">
                    Bảo vệ khi mở tủ
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-on-surface-variant leading-[16px]">
                  Xác nhận an toàn trước khi kích hoạt lệnh mở chốt từ xa
                </Text>
              </View>

              <Switch
                value={biometricLockerEnabled}
                onValueChange={handleToggleBiometricLocker}
                trackColor={{
                  false: COLORS.surfaceHighlight,
                  true: COLORS.primary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Nhóm 3: Thông tin an toàn phiên làm việc */}
        <View className="bg-surface-elevated/60 rounded-2xl border border-outline/50 p-4 flex-row items-start">
          <Ionicons
            name="phone-portrait-outline"
            size={18}
            color={COLORS.onSurfaceSubtle}
            style={{ marginTop: 2, marginRight: 10 }}
          />
          <View className="flex-1">
            <Text className="text-[13px] font-hanken-bold text-white mb-1">
              Thiết bị này đang hoạt động
            </Text>
            <Text className="text-[11px] font-geist text-on-surface-variant leading-[16px]">
              Phiên làm việc được bảo vệ bằng mã hóa JWT. Khi bạn đổi mật khẩu, hệ thống sẽ tự động thu hồi phiên đăng nhập trên các thiết bị khác.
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
    </View>
  );
}
