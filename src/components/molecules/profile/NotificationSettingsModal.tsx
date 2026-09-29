/* Hallmark · component: modal · genre: modern-minimal · theme: cobalt */
import React, { useState, useEffect, useCallback } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Switch,
  Linking,
  ActivityIndicator,
  ScrollView,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { COLORS } from "@/constants/theme";
import { registerAndSyncPushToken } from "@/services/pushNotification";
import { useSwipeDownModal } from "@/hooks/useSwipeDownModal";

interface NotificationSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface NotificationPreferences {
  parcelArrival: boolean;
  overdueAlert: boolean;
  systemUpdate: boolean;
}

const STORAGE_KEY_PREFS = "SMART_LOCKER_NOTIFICATION_PREFS";

const DEFAULT_PREFERENCES: NotificationPreferences = {
  parcelArrival: true,
  overdueAlert: true,
  systemUpdate: true,
};

// Hộp thoại cấu hình thông báo hệ thống và tùy chọn các kênh cảnh báo của trạm tủ
export function NotificationSettingsModal({
  visible,
  onClose,
}: NotificationSettingsModalProps) {
  const insets = useSafeAreaInsets();
  const [permissionStatus, setPermissionStatus] =
    useState<string>("undetermined");
  const [isLoadingPermission, setIsLoadingPermission] = useState<boolean>(true);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(DEFAULT_PREFERENCES);

  const { translateY, backdropOpacity, handleDismiss, panHandlers } =
    useSwipeDownModal({ visible, onClose });

  // Kiểm tra quyền thông báo hiện tại từ hệ điều hành thiết bị
  const checkPermission = useCallback(async () => {
    setIsLoadingPermission(true);
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionStatus(status);
    } catch {
      setPermissionStatus("undetermined");
    } finally {
      setIsLoadingPermission(false);
    }
  }, []);

  // Đọc cấu hình tùy chọn thông báo người dùng đã lưu trữ trong SecureStore
  const loadPreferences = useCallback(async () => {
    try {
      const stored = await SecureStore.getItemAsync(STORAGE_KEY_PREFS);
      if (stored) {
        setPreferences(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Kích hoạt nạp lại trạng thái quyền và cấu hình thông báo khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      checkPermission();
      loadPreferences();
    }
  }, [visible, checkPermission, loadPreferences]);

  // Lưu tùy chọn thông báo mới vào bộ nhớ thiết bị
  const savePreferences = async (newPrefs: NotificationPreferences) => {
    setPreferences(newPrefs);
    try {
      await SecureStore.setItemAsync(
        STORAGE_KEY_PREFS,
        JSON.stringify(newPrefs),
      );
    } catch {}
  };

  // Cập nhật trạng thái bật tắt cho từng nhóm thông báo riêng biệt
  const handleTogglePreference = (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const updated = { ...preferences, [key]: value };
    savePreferences(updated);
  };

  // Kích hoạt xin cấp quyền hoặc điều hướng sang trang cài đặt của hệ điều hành
  const handleRequestOrOpenSettings = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    if (permissionStatus === "denied") {
      await Linking.openSettings();
      return;
    }

    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });

    setPermissionStatus(status);

    if (status === "granted") {
      await registerAndSyncPushToken();
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
    }
  };

  // Phát thông báo đẩy thử nghiệm ngay trên màn hình thiết bị
  const handleSendTestNotification = async () => {
    if (permissionStatus !== "granted") {
      handleRequestOrOpenSettings();
      return;
    }

    setIsSendingTest(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Smart Locker · Parcel Arrived",
          body: "Shipment #SP-842091 has arrived at Station A. Pickup OTP: 842091.",
          sound: "default",
          data: { type: "package_arrived" },
        },
        trigger: null,
      });

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Notification failed",
        text2: "Unable to schedule notification. Check device permissions.",
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const isGranted = permissionStatus === "granted";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View className="flex-1 justify-end">
        {/* Lớp nền mờ đồng bộ độ mờ theo khoảng cách kéo */}
        <Animated.View
          style={{ opacity: backdropOpacity }}
          className="absolute inset-0 bg-black"
          pointerEvents="none"
        />

        {/* Vùng bấm ra ngoài để đóng hộp thoại */}
        <Pressable className="flex-1" onPress={handleDismiss} />

        {/* Khung nội dung hộp thoại hỗ trợ dịch chuyển theo cử chỉ vuốt */}
        <Animated.View
          style={[
            { transform: [{ translateY }] },
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          className="bg-white rounded-t-[28px] border-t border-slate-100 px-5 pt-3 max-h-[90%]"
        >
          {/* Vùng thanh gạt hỗ trợ cử chỉ vuốt kéo xuống để đóng */}
          <View
            {...panHandlers}
            className="w-full py-2.5 items-center justify-center -mt-1 mb-2"
          >
            <View className="w-10 h-1 bg-slate-200 rounded-full" />
          </View>

          {/* Header tiêu đề và nút đóng */}
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1 mr-3">
              <Text className="text-[20px] font-hanken-extrabold text-slate-900 tracking-tight">
                Notification Settings
              </Text>
              <Text className="text-[13px] font-geist text-slate-500 mt-1">
                Configure delivery alerts and station maintenance notices
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleDismiss}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200 mt-0.5"
            >
              <Ionicons
                name="close"
                size={16}
                color={COLORS.onBackgroundMuted}
              />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Thẻ hiển thị trạng thái quyền thông báo hệ điều hành */}
            <View
              className="rounded-2xl p-4 border mb-5"
              style={{
                backgroundColor: isGranted
                  ? COLORS.successContainer
                  : COLORS.warningContainer,
                borderColor: isGranted
                  ? "rgba(16, 185, 129, 0.25)"
                  : "rgba(245, 158, 11, 0.25)",
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 mr-3">
                  <View
                    className="w-9 h-9 rounded-full items-center justify-center mr-3"
                    style={{
                      backgroundColor: isGranted
                        ? "rgba(16, 185, 129, 0.2)"
                        : "rgba(245, 158, 11, 0.2)",
                    }}
                  >
                    <Ionicons
                      name={isGranted ? "notifications" : "notifications-off"}
                      size={18}
                      color={isGranted ? COLORS.success : COLORS.warning}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[14px] font-hanken-bold text-slate-900">
                      {isGranted
                        ? "Push Notifications Active"
                        : "Notifications Disabled"}
                    </Text>
                    <Text className="text-[12px] font-geist text-slate-500 mt-0.5">
                      {isGranted
                        ? "Device is ready to receive instant locker alerts"
                        : "Enable notifications to receive pickup OTP codes"}
                    </Text>
                  </View>
                </View>

                {isLoadingPermission ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : !isGranted ? (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleRequestOrOpenSettings}
                    className="px-3 py-1.5 rounded-lg"
                    style={{ backgroundColor: COLORS.warning }}
                  >
                    <Text className="text-[11px] font-hanken-bold text-white">
                      {permissionStatus === "denied" ? "Settings" : "Enable"}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View
                    className="px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: "rgba(16, 185, 129, 0.2)" }}
                  >
                    <Text
                      className="text-[10px] font-geist-semibold"
                      style={{ color: COLORS.success }}
                    >
                      ACTIVE
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Danh sách các tùy chọn thông báo dạng phẳng */}
            <Text className="text-[13px] font-hanken-bold text-slate-900 mb-2 ml-1">
              Preferences
            </Text>

            <View className="border-t border-slate-100 mb-5">
              {/* Tùy chọn 1: Bưu kiện đến & Mã OTP */}
              <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
                <View className="flex-1 mr-4">
                  <View className="flex-row items-center mb-0.5">
                    <Ionicons
                      name="cube-outline"
                      size={16}
                      color={COLORS.primary}
                      style={{ marginRight: 6 }}
                    />
                    <Text className="text-[14px] font-hanken-bold text-slate-900">
                      Parcel Delivery & OTP
                    </Text>
                  </View>
                  <Text className="text-[12px] font-geist text-slate-500 leading-[17px]">
                    Instant alert when courier drops package into your assigned
                    locker box
                  </Text>
                </View>

                <Switch
                  value={preferences.parcelArrival}
                  onValueChange={(val) =>
                    handleTogglePreference("parcelArrival", val)
                  }
                  trackColor={{ false: COLORS.outline, true: COLORS.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Tùy chọn 2: Cảnh báo lưu kho quá hạn 48h */}
              <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
                <View className="flex-1 mr-4">
                  <View className="flex-row items-center mb-0.5">
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={COLORS.error}
                      style={{ marginRight: 6 }}
                    />
                    <Text className="text-[14px] font-hanken-bold text-slate-900">
                      Overdue Storage Alerts
                    </Text>
                  </View>
                  <Text className="text-[12px] font-geist text-slate-500 leading-[17px]">
                    Reminders before packages exceed the 48-hour free locker
                    storage limit
                  </Text>
                </View>

                <Switch
                  value={preferences.overdueAlert}
                  onValueChange={(val) =>
                    handleTogglePreference("overdueAlert", val)
                  }
                  trackColor={{ false: COLORS.outline, true: COLORS.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Tùy chọn 3: Thông báo duyệt tài khoản & trạm tủ */}
              <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100">
                <View className="flex-1 mr-4">
                  <View className="flex-row items-center mb-0.5">
                    <Ionicons
                      name="business-outline"
                      size={16}
                      color={COLORS.onBackgroundMuted}
                      style={{ marginRight: 6 }}
                    />
                    <Text className="text-[14px] font-hanken-bold text-slate-900">
                      Building & System Updates
                    </Text>
                  </View>
                  <Text className="text-[12px] font-geist text-slate-500 leading-[17px]">
                    Resident verification approvals and scheduled station
                    maintenance
                  </Text>
                </View>

                <Switch
                  value={preferences.systemUpdate}
                  onValueChange={(val) =>
                    handleTogglePreference("systemUpdate", val)
                  }
                  trackColor={{ false: COLORS.outline, true: COLORS.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            {/* Nút gửi thông báo thử nghiệm trực tiếp */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSendTestNotification}
              disabled={isSendingTest}
              className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 flex-row items-center justify-center mb-3"
            >
              {isSendingTest ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <>
                  <Ionicons
                    name="paper-plane-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text className="text-[13px] font-hanken-bold text-slate-800">
                    Send Test Notification
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Ghi chú chân trang */}
            <Text className="text-[11px] font-geist text-slate-400 text-center px-4 leading-[16px]">
              Notification preferences are securely saved on your device and
              applied immediately.
            </Text>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
