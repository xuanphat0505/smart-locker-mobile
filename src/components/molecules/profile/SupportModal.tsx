import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Linking,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/theme";

interface SupportModalProps {
  visible: boolean;
  onClose: () => void;
  buildingName?: string;
  hotline?: string;
  email?: string;
}

const DEFAULT_SUPPORT_HOTLINE = "028 3822 6868";
const DEFAULT_SUPPORT_EMAIL = "bql@smartlocker.vn";

// Hộp thoại liên hệ Ban Quản Lý với giao diện phẳng tối giản chuẩn Industrial Basalt
export function SupportModal({
  visible,
  onClose,
  buildingName,
  hotline = DEFAULT_SUPPORT_HOTLINE,
  email = DEFAULT_SUPPORT_EMAIL,
}: SupportModalProps) {
  const insets = useSafeAreaInsets();

  // Thực hiện cuộc gọi tới số điện thoại hotline của ban quản lý
  const handleMakeCall = async (phoneNumber: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const cleanPhone = phoneNumber.replace(/[^0-9+]/g, "");
      const url = `tel:${cleanPhone}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Không thể gọi điện",
          `Thiết bị không hỗ trợ tính năng gọi điện thoại tới số ${phoneNumber}`,
        );
      }
    } catch {
      Alert.alert(
        "Lỗi cuộc gọi",
        "Đã xảy ra sự cố khi kết nối tới ứng dụng gọi điện thoại",
      );
    }
  };

  // Mở ứng dụng thư điện tử để gửi yêu cầu hỗ trợ tới ban quản lý tòa nhà
  const handleSendEmail = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const targetEmail = email || DEFAULT_SUPPORT_EMAIL;
      const subject = encodeURIComponent(
        `[Smart Locker] Hỗ trợ cư dân - ${buildingName || "Căn hộ"}`,
      );
      const url = `mailto:${targetEmail}?subject=${subject}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Không thể gửi email",
          `Không tìm thấy ứng dụng email để gửi thư đến ${targetEmail}`,
        );
      }
    } catch {
      Alert.alert(
        "Lỗi email",
        "Đã xảy ra sự cố khi kết nối tới ứng dụng thư điện tử",
      );
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/60 justify-end" onPress={onClose}>
        <Pressable
          className="bg-surface-elevated rounded-t-3xl border-t border-outline px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 24) }}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Thanh gạt trang trí */}
          <View className="w-10 h-1 bg-outline rounded-full mx-auto mb-4" />

          {/* Header tiêu đề và nút đóng */}
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-1 mr-3">
              <Text className="text-[18px] font-hanken-extrabold text-white">
                Liên hệ Ban Quản Lý
              </Text>
              <Text className="text-[12px] font-geist text-on-surface-variant mt-0.5">
                {buildingName || "Tòa nhà cư dân"}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface items-center justify-center border border-outline"
            >
              <Ionicons name="close" size={16} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {/* Danh sách kênh liên hệ dạng hàng phẳng */}
          <View className="bg-surface rounded-2xl border border-outline overflow-hidden mb-4">
            {/* Hàng Hotline */}
            <View className="flex-row items-center justify-between p-4 border-b border-outline">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-on-surface-subtle uppercase tracking-wider mb-1">
                  Hotline Lễ Tân & BQL
                </Text>
                <Text className="text-[16px] font-hanken-extrabold text-white">
                  {hotline}
                </Text>
                <Text className="text-[11px] font-geist text-on-surface-variant mt-0.5">
                  07:30 – 21:00 (Hàng ngày)
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMakeCall(hotline)}
                className="w-10 h-10 rounded-full bg-primary items-center justify-center"
              >
                <Ionicons name="call" size={17} color={COLORS.onPrimary} />
              </TouchableOpacity>
            </View>

            {/* Hàng Email */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-on-surface-subtle uppercase tracking-wider mb-1">
                  Hòm thư điện tử BQL
                </Text>
                <Text
                  className="text-[14px] font-geist text-white"
                  numberOfLines={1}
                >
                  {email}
                </Text>
                <Text className="text-[11px] font-geist text-on-surface-variant mt-0.5">
                  Phản hồi trong 24 giờ
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleSendEmail}
                className="w-10 h-10 rounded-full bg-surface-elevated border border-outline items-center justify-center"
              >
                <Ionicons
                  name="mail-outline"
                  size={17}
                  color={COLORS.onSurface}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Ghi chú sảnh đón tinh gọn */}
          <View className="flex-row items-center px-1">
            <Ionicons
              name="location-outline"
              size={14}
              color={COLORS.onSurfaceSubtle}
              style={{ marginRight: 6 }}
            />
            <Text className="text-[11px] font-geist text-on-surface-subtle flex-1">
              Hỗ trợ trực tiếp tại Quầy Lễ Tân tầng 1 sảnh đón tòa nhà
            </Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
