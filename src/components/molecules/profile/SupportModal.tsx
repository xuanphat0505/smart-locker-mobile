import React from "react";
import { View, Text, TouchableOpacity, Linking, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import { BottomSheetModal } from "@/components/molecules/common";

interface SupportModalProps {
  visible: boolean;
  onClose: () => void;
  buildingName?: string;
  hotline?: string;
  email?: string;
}


// Hộp thoại liên hệ Ban Quản Lý với giao diện phẳng tối giản chuẩn Industrial Basalt
export function SupportModal({
  visible,
  onClose,
  buildingName,
  hotline,
  email,
}: SupportModalProps) {
  // Thực hiện cuộc gọi tới số điện thoại hotline của ban quản lý
  const handleMakeCall = async (phoneNumber: string) => {
    try {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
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
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      if (!email) return;
      const targetEmail = email;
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
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Contact Management"
      subtitle={buildingName || "Resident Building"}
      showCloseButton
    >
      {/* Danh sách kênh liên hệ dạng hàng phẳng */}
      <View className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden mb-4">
        {/* Hàng Hotline */}
        <View className="flex-row items-center justify-between p-4 border-b border-slate-200">
          <View className="flex-1 mr-3">
            <Text className="text-[11px] font-geist text-slate-500 uppercase tracking-wider mb-1">
              Reception & Management Hotline
            </Text>
            <Text className="text-[16px] font-hanken-extrabold text-slate-900">
              {hotline || "Not available"}
            </Text>
            <Text className="text-[11px] font-geist text-slate-500 mt-0.5">
              07:30 – 21:00 (Daily)
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={!hotline}
            onPress={() => hotline && handleMakeCall(hotline)}
            className={`w-10 h-10 rounded-full bg-primary items-center justify-center ${hotline ? "" : "opacity-40"}`}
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
              {email || "Not available"}
            </Text>
            <Text className="text-[11px] font-geist text-slate-500 mt-0.5">
              Response within 24 hours
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={!email}
            onPress={handleSendEmail}
            className={`w-10 h-10 rounded-full bg-white border border-slate-200 items-center justify-center ${email ? "" : "opacity-40"}`}
          >
            <Ionicons name="mail-outline" size={17} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Ghi chú sảnh đón tinh gọn */}
      <View className="flex-row items-center px-1">
        <Ionicons
          name="location-outline"
          size={14}
          color={COLORS.onSurfaceVariant}
          style={{ marginRight: 6 }}
        />
        <Text className="text-[11px] font-geist text-slate-500 flex-1">
          In-person assistance available at 1st floor reception lobby
        </Text>
      </View>
    </BottomSheetModal>
  );
}
