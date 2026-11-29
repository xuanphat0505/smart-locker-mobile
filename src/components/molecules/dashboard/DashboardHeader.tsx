import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { DEFAULT_AVATAR_URL } from "@/constants";
import { COLORS } from "@/constants/theme";

interface DashboardHeaderProps {
  userName: string;
  avatarUrl?: string;
  apartment?: string;
  pendingCount: number;
  unreadNotifications: number;
  onNotificationPress: () => void;
  onAssistantPress?: () => void;
  onAvatarPress?: () => void;
}

// Header trang chủ với avatar, thương hiệu, chuông báo và lời chào cá nhân hóa
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName,
  avatarUrl,
  pendingCount,
  unreadNotifications,
  onNotificationPress,
  onAssistantPress,
  onAvatarPress,
}) => {
  // Xử lý rung xúc giác nhẹ khi người dùng chạm vào nút chuông thông báo
  const handleNotificationPress = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onNotificationPress();
  };

  // Xử lý rung xúc giác nhẹ khi người dùng mở trợ lý
  const handleAssistantPress = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onAssistantPress?.();
  };

  return (
    <View className="px-5 pt-2 mb-5">
      {/* Hàng 1: Avatar người dùng - Logo thương hiệu - Nút trợ lý và thông báo */}
      <View className="flex-row items-center justify-between mb-4">
        {/* Avatar đại diện có viền tròn mềm mại */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onAvatarPress}
          className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200 items-center justify-center"
        >
          <Image
            source={{ uri: avatarUrl || DEFAULT_AVATAR_URL }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </TouchableOpacity>

        {/* Logo và tên thương hiệu PARCELYN căn giữa tuyệt đối để không lệch khi bên phải có hai nút */}
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 flex-row items-center justify-center"
        >
          {/* <BrandLogo size={28} /> */}
          <Text className="text-[18px] font-hanken-extrabold tracking-[0.5px] text-slate-900 ml-2">
            PARCE<Text className="text-slate-400 font-hanken-extrabold">LYN</Text>
          </Text>
        </View>

        {/* Nhóm nút bên phải: trợ lý và chuông thông báo */}
        <View className="flex-row items-center">
          {onAssistantPress ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleAssistantPress}
              accessibilityRole="button"
              accessibilityLabel="Open assistant"
              className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200 shadow-sm mr-2"
            >
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={19}
                color={COLORS.secondary}
              />
            </TouchableOpacity>
          ) : null}

          {/* Nút chuông thông báo bo tròn nền trắng */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleNotificationPress}
            className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200 shadow-sm relative"
          >
            <Ionicons name="notifications-outline" size={19} color={COLORS.secondary} />
            {unreadNotifications > 0 && (
              <View
                accessibilityLabel={`${unreadNotifications} unread notifications`}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary border-2 border-white items-center justify-center"
              >
                <Text className="text-[9px] font-geist-bold text-white">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Hàng 2: Lời chào mừng cá nhân và số lượng bưu phẩm chờ nhận */}
      <View>
        <Text className="text-[26px] font-hanken-extrabold text-slate-900 tracking-tight">
          Hello, {userName || "John"} 👋
        </Text>
        <Text className="text-[13px] font-hanken text-slate-500 mt-0.5">
          {pendingCount > 0
            ? `You have ${pendingCount} parcel${pendingCount > 1 ? "s" : ""} pending`
            : "All caught up! No parcels pending today"}
        </Text>
      </View>
    </View>
  );
};
