import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Linking,
  Alert,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/theme";
import { useSwipeDownModal } from "@/hooks/useSwipeDownModal";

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
  const { translateY, backdropOpacity, handleDismiss, panHandlers } =
    useSwipeDownModal({ visible, onClose });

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
          "Unable to Call",
          `This device does not support phone calls to ${phoneNumber}`,
        );
      }
    } catch {
      Alert.alert(
        "Call Error",
        "An error occurred while connecting to the phone application",
      );
    }
  };

  // Mở ứng dụng thư điện tử để gửi yêu cầu hỗ trợ tới ban quản lý tòa nhà
  const handleSendEmail = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const targetEmail = email || DEFAULT_SUPPORT_EMAIL;
      const subject = encodeURIComponent(
        `[Smart Locker] Resident Support - ${buildingName || "Apartment"}`,
      );
      const url = `mailto:${targetEmail}?subject=${subject}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Unable to Send Email",
          `No email client found to send to ${targetEmail}`,
        );
      }
    } catch {
      Alert.alert(
        "Email Error",
        "An error occurred while connecting to the email application",
      );
    }
  };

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
          className="bg-white rounded-t-[28px] border-t border-slate-100 px-5 pt-3"
        >
          {/* Vùng thanh gạt hỗ trợ cử chỉ vuốt kéo xuống để đóng */}
          <View
            {...panHandlers}
            className="w-full py-2.5 items-center justify-center -mt-1 mb-2"
          >
            <View className="w-10 h-1 bg-slate-200 rounded-full" />
          </View>

          {/* Header tiêu đề và nút đóng */}
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-1 mr-3">
              <Text className="text-[18px] font-hanken-extrabold text-slate-900">
                Contact Management
              </Text>
              <Text className="text-[12px] font-geist text-slate-500 mt-0.5">
                {buildingName || "Resident Building"}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleDismiss}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200"
            >
              <Ionicons name="close" size={16} color="#475569" />
            </TouchableOpacity>
          </View>

          {/* Danh sách kênh liên hệ dạng hàng phẳng */}
          <View className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden mb-4">
            {/* Hàng Hotline */}
            <View className="flex-row items-center justify-between p-4 border-b border-slate-200">
              <View className="flex-1 mr-3">
                <Text className="text-[11px] font-geist text-slate-500 uppercase tracking-wider mb-1">
                  Reception & Management Hotline
                </Text>
                <Text className="text-[16px] font-hanken-extrabold text-slate-900">
                  {hotline}
                </Text>
                <Text className="text-[11px] font-geist text-slate-500 mt-0.5">
                  07:30 – 21:00 (Daily)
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
                <Text className="text-[11px] font-geist text-slate-500 uppercase tracking-wider mb-1">
                  Management Support Email
                </Text>
                <Text
                  className="text-[14px] font-geist text-slate-900"
                  numberOfLines={1}
                >
                  {email}
                </Text>
                <Text className="text-[11px] font-geist text-slate-500 mt-0.5">
                  Response within 24 hours
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleSendEmail}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 items-center justify-center"
              >
                <Ionicons
                  name="mail-outline"
                  size={17}
                  color="#0F172A"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Ghi chú sảnh đón tinh gọn */}
          <View className="flex-row items-center px-1">
            <Ionicons
              name="location-outline"
              size={14}
              color="#64748B"
              style={{ marginRight: 6 }}
            />
            <Text className="text-[11px] font-geist text-slate-500 flex-1">
              In-person assistance available at 1st floor reception lobby
            </Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
