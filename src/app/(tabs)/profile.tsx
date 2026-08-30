import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { UserRole } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { GlowButton } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình tài khoản cá nhân, thông tin trạm tủ và chuyển đổi vai trò linh hoạt
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { currentRole, user, setRole } = useAuthStore();
  const { logout, isLoading: isLoggingOut } = useAuth();

  const isResident = currentRole === "RESIDENT";

  const handleSelectRole = (role: UserRole) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    setRole(role);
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
            {isResident ? "Hồ Sơ Cư Dân" : "Thiết Bị & Tài Xế"}
          </Text>
          <Text className="text-[13px] font-hanken text-on-surface-variant">
            {isResident
              ? "Quản lý căn hộ và phân quyền tương tác trạm tủ"
              : "Quản lý phương tiện, trạng thái kết nối IoT và ca làm việc"}
          </Text>
        </View>

        {/* Thẻ thông tin cá nhân Dark Theme */}
        <View
          className="bg-surface rounded-xl p-6 items-center border border-outline mb-5"
          style={SHADOW.card}
        >
          <View className="w-18 h-18 rounded-full bg-surface-elevated justify-center items-center border-2 border-primary mb-3">
            <Ionicons
              name={isResident ? "person" : "bicycle"}
              size={36}
              color={COLORS.primary}
            />
          </View>

          <Text className="text-[18px] font-hanken-extrabold text-white mb-0.5">
            {user.name}
          </Text>
          <Text className="text-[13px] font-geist text-on-surface-variant mb-3">
            {user.phone}
          </Text>

          <View className="flex-row items-center bg-primary px-3 py-1.5 rounded-full">
            <Ionicons
              name="shield-checkmark"
              size={14}
              color="#FFFFFF"
              className="mr-1"
            />
            <Text className="text-[11px] font-hanken-extrabold text-white tracking-[0.5px] ml-1">
              {isResident ? "CƯ DÂN GREEN PARK" : "SHIPPER ĐỐI TÁC"}
            </Text>
          </View>
        </View>

        {/* Mục chuyển đổi vai trò trực quan */}
        <View className="mb-5">
          <Text className="text-[15px] font-hanken-bold text-white mb-3">
            Chuyển Đổi Phân Quyền (RBAC)
          </Text>

          <View className="gap-2.5">
            {/* Card Cư Dân */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleSelectRole("RESIDENT")}
              className={`bg-surface rounded-lg p-4 border-[1.5px] ${
                isResident ? "border-primary bg-[#1B1E26]" : "border-outline"
              }`}
              style={isResident ? SHADOW.glowOrange : undefined}
            >
              <View
                className={`w-9 h-9 rounded-full justify-center items-center mb-2.5 ${
                  isResident ? "bg-primary" : "bg-surface-elevated"
                }`}
              >
                <Ionicons
                  name="home"
                  size={20}
                  color={isResident ? "#FFFFFF" : COLORS.onSurfaceVariant}
                />
              </View>
              <Text
                className={`text-[15px] font-hanken-bold mb-1 ${
                  isResident ? "text-white" : "text-on-surface-variant"
                }`}
              >
                Cư Dân (Resident)
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-subtle leading-[16px]">
                Nhận thông báo Push, nhập OTP 6 số, mở khóa nhận bưu phẩm
              </Text>
            </TouchableOpacity>

            {/* Card Shipper */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleSelectRole("SHIPPER")}
              className={`bg-surface rounded-lg p-4 border-[1.5px] ${
                !isResident ? "border-primary bg-[#1B1E26]" : "border-outline"
              }`}
              style={!isResident ? SHADOW.glowOrange : undefined}
            >
              <View
                className={`w-9 h-9 rounded-full justify-center items-center mb-2.5 ${
                  !isResident ? "bg-primary" : "bg-surface-elevated"
                }`}
              >
                <Ionicons
                  name="bicycle"
                  size={20}
                  color={!isResident ? "#FFFFFF" : COLORS.onSurfaceVariant}
                />
              </View>
              <Text
                className={`text-[15px] font-hanken-bold mb-1 ${
                  !isResident ? "text-white" : "text-on-surface-variant"
                }`}
              >
                Shipper (Giao Hàng)
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-subtle leading-[16px]">
                Quét mã vận đơn barcode, quản lý chuyến phát manifest, xem trạm
                tủ
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Thông tin phần cứng & Trạm tủ IoT */}
        <View className="mb-5">
          <Text className="text-[15px] font-hanken-bold text-white mb-3">
            Hạ Tầng Trạm Tủ IoT
          </Text>

          <View className="bg-surface rounded-lg p-4 border border-outline">
            <View className="flex-row justify-between items-center">
              <Text className="text-[13px] font-hanken text-on-surface-variant">
                Tòa nhà liên kết
              </Text>
              <Text className="text-[13px] font-geist-semibold text-white">
                Chung cư Green Park (Tòa A)
              </Text>
            </View>

            <View className="h-[1px] bg-outline-variant my-3" />

            <View className="flex-row justify-between items-center">
              <Text className="text-[13px] font-hanken text-on-surface-variant">
                Trạm điều khiển ESP32
              </Text>
              <View className="flex-row items-center">
                <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
                <Text className="text-[12px] font-geist-semibold text-success">
                  Uptime 99.9%
                </Text>
              </View>
            </View>

            <View className="h-[1px] bg-outline-variant my-3" />

            <View className="flex-row justify-between items-center">
              <Text className="text-[13px] font-hanken text-on-surface-variant">
                Giao thức MQTT TLS
              </Text>
              <View className="flex-row items-center">
                <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
                <Text className="text-[12px] font-geist-semibold text-success">
                  Đã kết nối
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Nút đăng xuất */}
        <View className="mt-2 mb-8">
          <GlowButton
            title={isLoggingOut ? "ĐANG ĐĂNG XUẤT..." : "ĐĂNG XUẤT TÀI KHOẢN"}
            onPress={logout}
            disabled={isLoggingOut}
            icon={<Ionicons name="log-out-outline" size={18} color="#FFF" />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
