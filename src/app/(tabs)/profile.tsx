import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuth } from "@/hooks/useAuth";
import { GlowButton } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình tài khoản cá nhân và thông tin cư dân căn hộ
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { logout, isLoading: isLoggingOut } = useAuth();

  // Xác nhận đăng xuất tài khoản
  const handleConfirmLogout = () => {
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
      ]
    );
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Tiêu đề trang */}
        <View className="mb-4">
          <Text className="text-[24px] font-hanken-extrabold text-white mb-1">
            Hồ Sơ Cư Dân
          </Text>
          <Text className="text-[13px] font-hanken text-on-surface-variant">
            Thông tin căn hộ và quyền nhận hàng tại tủ thông minh
          </Text>
        </View>

        {/* Thẻ thông tin cá nhân Dark Theme */}
        <View
          className="bg-surface rounded-xl p-6 items-center border border-outline mb-5"
          style={SHADOW.card}
        >
          <View className="w-16 h-16 rounded-full bg-surface-elevated justify-center items-center border-2 border-primary mb-3">
            <Ionicons
              name="person"
              size={32}
              color={COLORS.primary}
            />
          </View>

          <Text className="text-[18px] font-hanken-extrabold text-white mb-0.5">
            {user.name || "Cư Dân Smart Locker"}
          </Text>
          <Text className="text-[13px] font-geist text-on-surface-variant mb-1">
            {user.email || "resident@smartlocker.vn"}
          </Text>
          <Text className="text-[13px] font-geist text-on-surface-subtle mb-3">
            {user.phone || "0912 345 678"}
          </Text>

          <View className="flex-row items-center bg-primary/20 border border-primary/40 px-3 py-1.5 rounded-full">
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={COLORS.primary}
            />
            <Text className="text-[11px] font-hanken-extrabold text-primary tracking-[0.5px] ml-1.5">
              CƯ DÂN CHÍNH THỨC
            </Text>
          </View>
        </View>

        {/* Thông tin Căn Hộ & Chung Cư */}
        <View className="mb-5">
          <Text className="text-[15px] font-hanken-bold text-white mb-3">
            Thông Tin Căn Hộ
          </Text>

          <View className="bg-surface rounded-xl p-4 border border-outline">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Ionicons name="business-outline" size={18} color={COLORS.primary} />
                <Text className="text-[13px] font-hanken text-on-surface-variant ml-2">
                  Tòa nhà / Chung cư
                </Text>
              </View>
              <Text className="text-[13px] font-geist-semibold text-white">
                {user.buildingName || "Vinhomes Grand Park"}
              </Text>
            </View>

            <View className="h-[1px] bg-outline-variant my-3" />

            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Ionicons name="home-outline" size={18} color={COLORS.primary} />
                <Text className="text-[13px] font-hanken text-on-surface-variant ml-2">
                  Số căn hộ
                </Text>
              </View>
              <Text className="text-[13px] font-geist-semibold text-white">
                {user.apartment || "A1204"}
              </Text>
            </View>

            <View className="h-[1px] bg-outline-variant my-3" />

            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
                <Text className="text-[13px] font-hanken text-on-surface-variant ml-2">
                  Trạm tủ chỉ định
                </Text>
              </View>
              <Text className="text-[13px] font-geist-semibold text-success">
                Trạm Sảnh A (Hoạt động)
              </Text>
            </View>
          </View>
        </View>

        {/* Cài đặt & Hỗ trợ */}
        <View className="mb-6">
          <Text className="text-[15px] font-hanken-bold text-white mb-3">
            Hỗ Trợ & Cài Đặt
          </Text>

          <View className="bg-surface rounded-xl border border-outline overflow-hidden">
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant"
            >
              <View className="flex-row items-center">
                <Ionicons name="notifications-outline" size={18} color={COLORS.onSurfaceVariant} />
                <Text className="text-[14px] font-hanken text-white ml-3">
                  Thông báo nhận hàng Push
                </Text>
              </View>
              <Text className="text-[12px] font-geist text-success">Bật</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant"
            >
              <View className="flex-row items-center">
                <Ionicons name="call-outline" size={18} color={COLORS.onSurfaceVariant} />
                <Text className="text-[14px] font-hanken text-white ml-3">
                  Hotline Ban Quản Lý
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.onSurfaceSubtle} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center">
                <Ionicons name="help-circle-outline" size={18} color={COLORS.onSurfaceVariant} />
                <Text className="text-[14px] font-hanken text-white ml-3">
                  Hướng dẫn sử dụng tủ đồ
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.onSurfaceSubtle} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nút Đăng Xuất */}
        <View className="mb-4">
          <GlowButton
            title={isLoggingOut ? "ĐANG ĐĂNG XUẤT..." : "ĐĂNG XUẤT"}
            onPress={handleConfirmLogout}
            variant="outline"
            size="md"
            icon={
              <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}
