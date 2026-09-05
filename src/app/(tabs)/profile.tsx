import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuth } from "@/hooks/useAuth";
import { COLORS } from "@/constants/theme";
import { getInitials } from "@/utils/format";

// Màn hình tài khoản Cá Nhân chuẩn theo Screen 7 của bản thiết kế mẫu
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  // Xác nhận đăng xuất tài khoản
  const handleConfirmLogout = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất khỏi tài khoản cư dân không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đăng xuất",
          style: "destructive",
          onPress: () => logout(),
        },
      ],
    );
  };

  const menuItems = [
    {
      id: "notifications",
      label: "Thông báo",
      icon: "notifications-outline" as const,
    },
    {
      id: "security",
      label: "Bảo mật",
      icon: "shield-checkmark-outline" as const,
    },
    {
      id: "support",
      label: "Liên hệ ban quản lý",
      icon: "call-outline" as const,
    },
    {
      id: "guide",
      label: "Hướng dẫn sử dụng",
      icon: "help-circle-outline" as const,
    },
  ];

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header đỉnh: Tiêu đề + Icon cài đặt */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <Text className="text-[24px] font-hanken-extrabold text-white">
          Cá Nhân
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {}}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="settings-outline" size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Khối thông tin hồ sơ cư dân */}
        <View className="items-center my-3">
          <View className="w-20 h-20 rounded-full bg-surface-elevated border-2 border-primary/30 justify-center items-center mb-3">
            <Text className="text-[22px] font-hanken-extrabold text-primary">
              {getInitials(user.name)}
            </Text>
          </View>

          <Text className="text-[20px] font-hanken-extrabold text-white mb-0.5">
            {user.name || "Ưbauwbw"}
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant">
            {user.phone || "0397 192 563"}
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant mb-2.5">
            {user.email || "phattrian0520041@gmail.com"}
          </Text>

          <View className="flex-row items-center bg-success/12 px-3 py-1 rounded-full border border-success/30">
            <Ionicons
              name="checkmark-circle"
              size={13}
              color={COLORS.success}
            />
            <Text className="text-[11px] font-geist-semibold text-success ml-1.5">
              Cư dân chính thức
            </Text>
          </View>
        </View>

        {/* Mục: Thông tin căn hộ */}
        <View className="mt-4 mb-2">
          <Text className="text-[13px] font-hanken-bold text-on-surface-variant mb-2.5">
            Thông tin căn hộ
          </Text>

          {/* 2 thẻ Tòa nhà & Căn hộ */}
          <View className="flex-row gap-2.5 mb-2.5">
            <View className="flex-1 bg-surface-elevated rounded-2xl p-3.5 border border-outline">
              <Ionicons
                name="business-outline"
                size={16}
                color={COLORS.onSurfaceSubtle}
              />
              <Text className="text-[11px] font-geist text-on-surface-subtle mt-1 mb-0.5">
                Tòa nhà
              </Text>
              <Text className="text-[15px] font-hanken-extrabold text-white">
                #{user.tower || "8ee9"}
              </Text>
            </View>

            <View className="flex-1 bg-surface-elevated rounded-2xl p-3.5 border border-outline">
              <Ionicons
                name="home-outline"
                size={16}
                color={COLORS.onSurfaceSubtle}
              />
              <Text className="text-[11px] font-geist text-on-surface-subtle mt-1 mb-0.5">
                Căn hộ
              </Text>
              <Text className="text-[15px] font-hanken-extrabold text-white">
                {user.apartment || "A101"}
              </Text>
            </View>
          </View>

          {/* Thẻ trạm tủ chỉ định */}
          <View className="bg-surface-elevated rounded-2xl p-3.5 border border-outline flex-row justify-between items-center">
            <View>
              <Text className="text-[11px] font-geist text-on-surface-subtle mb-1">
                Trạm tủ chỉ định
              </Text>
              <View className="flex-row items-center">
                <View className="w-2 h-2 rounded-full bg-success mr-2" />
                <Text className="text-[13px] font-hanken-bold text-white">
                  Trạm Sảnh A
                </Text>
                <Text className="text-[12px] font-geist text-success ml-1">
                  (Hoạt động)
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={COLORS.onSurfaceSubtle}
            />
          </View>
        </View>

        {/* Danh sách cài đặt & trợ giúp */}
        <View className="bg-surface-elevated rounded-2xl border border-outline mt-4 overflow-hidden">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              className={`flex-row items-center justify-between p-4 ${
                index < menuItems.length - 1 ? "border-b border-outline/50" : ""
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={COLORS.onSurfaceVariant}
                />
                <Text className="text-[13px] font-hanken text-white ml-3">
                  {item.label}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Nút đăng xuất */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleConfirmLogout}
          className="py-4 mt-6 items-center justify-center"
        >
          <Text className="text-[14px] font-hanken-bold text-error">
            Đăng xuất
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
