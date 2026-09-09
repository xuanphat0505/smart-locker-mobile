import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuth } from "@/hooks/useAuth";
import { COLORS } from "@/constants/theme";
import {
  UserAvatar,
  SupportModal,
  GuideModal,
} from "@/components/molecules/profile";
import {
  getApprovalBadgeConfig,
  getLockerStatusConfig,
} from "@/utils/badge-color";

// Màn hình tài khoản Cá Nhân chuẩn theo Screen 7 của bản thiết kế mẫu
export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, fetchProfile } = useAuthStore();
  const { logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [isSupportVisible, setIsSupportVisible] = useState(false);
  const [isGuideVisible, setIsGuideVisible] = useState(false);

  const badgeConfig = getApprovalBadgeConfig(user?.approvalStatus);
  const lockerStatusConfig = getLockerStatusConfig(
    user?.assignedLocker?.status,
  );

  // Xử lý chuyển hướng hoặc hiển thị hộp thoại khi người dùng chọn một mục cài đặt
  const handlePressMenuItem = (itemId: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    if (itemId === "support") {
      setIsSupportVisible(true);
      return;
    }

    if (itemId === "guide") {
      setIsGuideVisible(true);
      return;
    }

    if (itemId === "notifications") {
      Alert.alert(
        "Thông báo hệ thống",
        "Bạn đang nhận tất cả thông báo đơn hàng và mã OTP từ Smart Locker.",
        [{ text: "Đóng", style: "cancel" }],
      );
      return;
    }

    if (itemId === "security") {
      router.push("/security");
      return;
    }
  };

  // Tự động tải lại hồ sơ người dùng mới nhất từ máy chủ khi vào màn hình
  useEffect(() => {
    fetchProfile();
  }, []);

  // Làm mới thông tin hồ sơ tài khoản khi người dùng kéo màn hình
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    await fetchProfile();
    setRefreshing(false);
  }, [fetchProfile]);

  // Hiển thị thông tin chi tiết trạm tủ thông minh chỉ định cho căn hộ
  const handlePressLockerInfo = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    const locker = user?.assignedLocker;
    if (!locker) {
      Alert.alert(
        "Trạm tủ chỉ định",
        user?.buildingName
          ? `Tòa nhà ${user.buildingName} hiện chưa được gán trạm tủ hoạt động. Vui lòng liên hệ Ban Quản Lý để được hỗ trợ.`
          : "Tài khoản của bạn chưa được liên kết với tòa nhà nào.",
        [{ text: "Đóng", style: "cancel" }],
      );
      return;
    }
    Alert.alert(
      locker.name || "Trạm tủ chỉ định",
      `Mã trạm: ${locker.code || "Chưa cấp mã"}\nTòa nhà: ${user?.buildingName || "Chưa cập nhật"}\nVị trí: ${locker.locationDescription || "Khu vực sảnh đón tầng 1"}\nTrạng thái: ${locker.status === "ONLINE" ? "Đang hoạt động 24/7" : "Đang bảo trì kỹ thuật"}\nTổng số ngăn: ${locker.totalBoxes || 11} ngăn`,
      [{ text: "Đóng", style: "cancel" }],
    );
  };

  // Mở hộp thoại cài đặt nhanh cho người dùng
  const handlePressSettings = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    Alert.alert("Cài đặt ứng dụng", "Hệ thống Smart Locker phiên bản 1.0.0", [
      { text: "Đăng xuất", style: "destructive", onPress: handleConfirmLogout },
      { text: "Đóng", style: "cancel" },
    ]);
  };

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
          onPress={handlePressSettings}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="settings-outline" size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Khối thông tin hồ sơ cư dân */}
        <View className="items-center my-3">
          <View className="mb-3">
            <UserAvatar size={80} showEditBadge />
          </View>

          <Text className="text-[20px] font-hanken-extrabold text-white mb-0.5">
            {user?.name || "Cư dân"}
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant">
            {user?.phone || "Chưa cập nhật số điện thoại"}
          </Text>
          <Text className="text-[12px] font-geist text-on-surface-variant mb-2.5">
            {user?.email || "Chưa cập nhật email"}
          </Text>

          <View
            className={`flex-row items-center ${badgeConfig.bgColor} px-3 py-1 rounded-full border ${badgeConfig.borderColor}`}
          >
            <Ionicons
              name={badgeConfig.icon}
              size={13}
              color={badgeConfig.color}
            />
            <Text
              className={`text-[11px] font-geist-semibold ${badgeConfig.textColor} ml-1.5`}
            >
              {badgeConfig.label}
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
              <Text
                className="text-[15px] font-hanken-extrabold text-white"
                numberOfLines={1}
              >
                {user?.buildingName || "Chưa cập nhật"}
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
                {user?.apartment || "Chưa cập nhật"}
              </Text>
            </View>
          </View>

          {/* Thẻ trạm tủ chỉ định */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handlePressLockerInfo}
            className="bg-surface-elevated rounded-2xl p-3.5 border border-outline flex-row justify-between items-center"
          >
            <View className="flex-1 mr-2">
              <Text className="text-[11px] font-geist text-on-surface-subtle mb-1">
                Trạm tủ chỉ định
              </Text>
              <View className="flex-row items-center">
                <View
                  className={`w-2 h-2 rounded-full ${user?.assignedLocker ? lockerStatusConfig.dotColor : "bg-on-surface-subtle"} mr-2`}
                />
                <Text
                  className="text-[13px] font-hanken-bold text-white"
                  numberOfLines={1}
                >
                  {user?.assignedLocker?.name || "Chưa chỉ định trạm tủ"}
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

        {/* Danh sách cài đặt & trợ giúp */}
        <View className="bg-surface-elevated rounded-2xl border border-outline mt-4 overflow-hidden">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => handlePressMenuItem(item.id)}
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

      {/* Hộp thoại liên hệ Ban Quản Lý */}
      <SupportModal
        visible={isSupportVisible}
        onClose={() => setIsSupportVisible(false)}
        buildingName={user?.buildingName}
        hotline={user?.buildingHotline}
        email={user?.buildingEmail}
      />

      {/* Hộp thoại hướng dẫn sử dụng các phương thức nhận hàng */}
      <GuideModal
        visible={isGuideVisible}
        onClose={() => setIsGuideVisible(false)}
      />
    </View>
  );
}
