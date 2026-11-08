import React, { useState, useEffect, useCallback } from "react";
import { Text, Linking, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";
import { registerAndSyncPushToken } from "@/services/pushNotification";
import { BottomSheetModal } from "@/components/molecules/common";
import { usePricingPolicy } from "@/hooks/payment";
import { COLORS } from "@/constants/theme";

interface NotificationSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface NotificationTopicRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  isLast?: boolean;
}

// Một dòng chỉ đọc mô tả loại thông báo cư dân sẽ nhận, mọi biểu tượng dùng chung một tông để màu chỉ dành cho trạng thái
function NotificationTopicRow({
  icon,
  title,
  description,
  isLast = false,
}: NotificationTopicRowProps) {
  return (
    <View
      className={`flex-row items-start py-3.5 ${
        isLast ? "" : "border-b border-slate-100"
      }`}
    >
      <View
        className="w-9 h-9 rounded-[10px] items-center justify-center mr-3"
        style={{ backgroundColor: COLORS.surfaceHighlight }}
      >
        <Ionicons name={icon} size={17} color={COLORS.accent} />
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-hanken-bold text-slate-900 mb-0.5">
          {title}
        </Text>
        <Text className="text-[12px] font-geist text-slate-500 leading-[17px]">
          {description}
        </Text>
      </View>
    </View>
  );
}

// Hộp thoại hiển thị trạng thái quyền thông báo, các loại thông báo cư dân sẽ nhận và gửi thử thông báo
export function NotificationSettingsModal({
  visible,
  onClose,
}: NotificationSettingsModalProps) {
  const { policy } = usePricingPolicy();
  const [, setPermissionStatus] =
    useState<string>("undetermined");
  const [, setIsLoadingPermission] = useState<boolean>(true);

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

  // Nạp lại trạng thái quyền thông báo mỗi khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      checkPermission();
    }
  }, [visible, checkPermission]);


  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Notifications"
      subtitle="Check that this phone can receive locker alerts"
      showCloseButton
      maxHeightClass="max-h-[90%]"
    >
      <ScrollView showsVerticalScrollIndicator={false}>
       
        {/* Danh sách chỉ đọc các loại thông báo cư dân sẽ nhận */}
        <Text className="text-[15px] font-hanken-bold text-slate-900 mb-1">
          What you'll hear about
        </Text>

        <View className="mb-5">
          <NotificationTopicRow
            icon="cube-outline"
            title="Parcel arrivals"
            description="When a courier puts a package in your locker box"
          />
          <NotificationTopicRow
            icon="time-outline"
            title="Storage deadlines"
            description={`Reminders before the ${policy.t3Hours}-hour storage limit, and when fees apply`}
          />
          <NotificationTopicRow
            icon="shield-checkmark-outline"
            title="Account and security"
            description="Approval results, new pickup codes and security alerts"
          />
          <NotificationTopicRow
            icon="megaphone-outline"
            title="Building announcements"
            description="Notices from building management, including station maintenance"
            isLast
          />
        </View>

        {/* Ghi chú chân trang */}
        <Text className="text-[12px] font-geist text-slate-400 leading-[17px]">
          These alerts are needed to collect your parcels, so they can't be
          turned off here. To silence them, use your phone's notification
          settings.
        </Text>
      </ScrollView>
    </BottomSheetModal>
  );
}
