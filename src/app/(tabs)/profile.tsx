import React, { useEffect, useState, useCallback, useRef } from "react";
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
import { COLORS, SHADOW } from "@/constants/theme";
import { MarqueeText, MarqueeTextRef } from "@/components/atoms";
import {
  UserAvatar,
  SupportModal,
  GuideModal,
  NotificationSettingsModal,
  ResidentPassCard,
  PaymentQuickRow,
  StoragePricingModal,
  PaymentHistoryModal,
} from "@/components/molecules/profile";
import {
  getApprovalBadgeConfig,
  getLockerStatusConfig,
} from "@/utils/badge-color";

// Màn hình quản lý thông tin tài khoản cá nhân và cài đặt ứng dụng dành cho cư dân
export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, fetchProfile } = useAuthStore();
  const { logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [isSupportVisible, setIsSupportVisible] = useState(false);
  const [isGuideVisible, setIsGuideVisible] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [isPricingVisible, setIsPricingVisible] = useState(false);
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const badgeConfig = getApprovalBadgeConfig(user?.approvalStatus);
  const lockerStatusConfig = getLockerStatusConfig(
    user?.assignedLocker?.status,
  );
  const buildingMarqueeRef = useRef<MarqueeTextRef>(null);

  // Chuyển đổi nhãn trạng thái xác thực tài khoản sang tiếng Anh
  const getApprovalLabel = (status?: string) => {
    switch (status) {
      case "PENDING":
        return "Pending Approval";
      case "REJECTED":
        return "Approval Rejected";
      case "ACTIVE":
      default:
        return "Verified Resident";
    }
  };

  // Chuyển hướng đến màn hình chi tiết hoặc đăng ký gói Citibox Pass
  const handlePressPass = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/subscription");
  };

  // Mở hộp thoại xem lịch sử hóa đơn thanh toán SePay
  const handlePressHistory = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setIsHistoryVisible(true);
  };

  // Mở hộp thoại xem chi tiết biểu phí lưu kho 4 chặng
  const handlePressPricing = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setIsPricingVisible(true);
  };

  // Xử lý điều hướng hoặc hiển thị hộp thoại tương ứng khi người dùng bấm vào một mục cài đặt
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
      setIsNotificationVisible(true);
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
        "Assigned Locker Station",
        user?.buildingName
          ? `Building ${user.buildingName} does not have an active locker station assigned yet. Please contact Management for support.`
          : "Your account is not linked to any building yet.",
        [{ text: "Close", style: "cancel" }],
      );
      return;
    }
    Alert.alert(
      locker.name || "Assigned Locker Station",
      `Station Code: ${locker.code || "N/A"}\nBuilding: ${user?.buildingName || "N/A"}\nLocation: ${locker.locationDescription || "1st Floor Lobby"}\nStatus: ${locker.status === "ONLINE" ? "Active 24/7" : "Maintenance"}\nTotal Boxes: ${locker.totalBoxes || 11} compartments`,
      [{ text: "Close", style: "cancel" }],
    );
  };

  // Chuyển đổi giao diện sáng tối và thông báo tính năng đang hoàn thiện
  const handleToggleTheme = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setIsDarkMode((prev) => !prev);

  };

  // Xác nhận với người dùng trước khi thực hiện đăng xuất khỏi tài khoản
  const handleConfirmLogout = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out of your resident account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => logout(),
        },
      ],
    );
  };

  const menuItems = [
    {
      id: "notifications",
      label: "Notifications",
      icon: "notifications-outline" as const,
    },
    {
      id: "security",
      label: "Security & 2FA",
      icon: "shield-checkmark-outline" as const,
    },
    {
      id: "support",
      label: "Contact Management",
      icon: "call-outline" as const,
    },
    {
      id: "guide",
      label: "User Guide",
      icon: "help-circle-outline" as const,
    },
  ];

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Header đỉnh: Tiêu đề và nút chuyển đổi giao diện Sáng / Tối */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <Text className="text-[26px] font-hanken-extrabold text-slate-900 tracking-tight">
          Profile
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleToggleTheme}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons
            name={isDarkMode ? "sunny-outline" : "moon-outline"}
            size={19}
            color={isDarkMode ? "#0F172A" : "#0F172A"}
          />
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

          <Text className="text-[20px] font-hanken-extrabold text-slate-900 mb-0.5">
            {user?.name || "Resident"}
          </Text>
          <Text className="text-[12px] font-geist text-slate-500">
            {user?.phone || "No phone number updated"}
          </Text>
          <Text className="text-[12px] font-geist text-slate-500 mb-2.5">
            {user?.email || "No email updated"}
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
              {getApprovalLabel(user?.approvalStatus)}
            </Text>
          </View>
        </View>

        {/* Mục: Gói cước và tiện ích thanh toán */}
        <View className="mt-2 mb-1">
          <Text className="text-[12px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
            CITIBOX PASS & BILLING
          </Text>

          {/* Thẻ đặc quyền cư dân Citibox Pass phong cách sáng tinh gọn */}
          <ResidentPassCard
            isActive={
              user?.subscriptionStatus === "ACTIVE" &&
              Boolean(user?.subscriptionExpiresAt) &&
              new Date(user.subscriptionExpiresAt!).getTime() > Date.now()
            }
            expiresAt={user?.subscriptionExpiresAt}
            onPress={handlePressPass}
          />

          {/* Hàng phím tiện ích tra cứu hóa đơn và biểu phí tủ */}
          <PaymentQuickRow
            onPressHistory={handlePressHistory}
            onPressPricing={handlePressPricing}
          />
        </View>

        {/* Mục: Thông tin căn hộ */}
        <View className="mt-2 mb-2">
          <Text className="text-[12px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
            APARTMENT DETAILS
          </Text>

          {/* 2 thẻ Tòa nhà & Căn hộ */}
          <View className="flex-row gap-2.5 mb-2.5">
            {/* Thẻ Tòa nhà với hiệu ứng cuộn ngang thông minh */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => buildingMarqueeRef.current?.triggerScroll()}
              className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-100"
              style={SHADOW.card}
            >
              <Ionicons
                name="business-outline"
                size={16}
                color={COLORS.primary}
              />
              <Text className="text-[11px] font-geist text-slate-400 mt-1.5 mb-0.5">
                Building
              </Text>
              <MarqueeText
                ref={buildingMarqueeRef}
                text={user?.buildingName || "Not assigned"}
                className="text-[15px] font-hanken-extrabold text-slate-900"
              />
            </TouchableOpacity>

            <View
              className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-100"
              style={SHADOW.card}
            >
              <Ionicons
                name="home-outline"
                size={16}
                color={COLORS.primary}
              />
              <Text className="text-[11px] font-geist text-slate-400 mt-1.5 mb-0.5">
                Apartment
              </Text>
              <Text
                className="text-[15px] font-hanken-extrabold text-slate-900"
                numberOfLines={1}
              >
                {user?.apartment || "Not assigned"}
              </Text>
            </View>
          </View>

          {/* Thẻ trạm tủ chỉ định */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handlePressLockerInfo}
            className="bg-white rounded-2xl p-3.5 border border-slate-100 flex-row justify-between items-center"
            style={SHADOW.card}
          >
            <View className="flex-1 mr-2">
              <Text className="text-[11px] font-geist text-slate-400 mb-1">
                Assigned Locker Station
              </Text>
              <View className="flex-row items-center">
                <View
                  className={`w-2 h-2 rounded-full ${user?.assignedLocker ? lockerStatusConfig.dotColor : "bg-slate-300"} mr-2`}
                />
                <Text
                  className="text-[14px] font-hanken-bold text-slate-900"
                  numberOfLines={1}
                >
                  {user?.assignedLocker?.name || "No locker assigned"}
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        {/* Danh sách cài đặt & trợ giúp */}
        <View
          className="bg-white rounded-2xl border border-slate-100 mt-4 overflow-hidden"
          style={SHADOW.card}
        >
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => handlePressMenuItem(item.id)}
              className={`flex-row items-center justify-between p-4 ${
                index < menuItems.length - 1 ? "border-b border-slate-100" : ""
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name={item.icon}
                  size={18}
                  color="#475569"
                />
                <Text className="text-[14px] font-hanken-bold text-slate-800 ml-3">
                  {item.label}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color="#94A3B8"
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
            Log Out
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

      {/* Hộp thoại cài đặt thông báo hệ thống */}
      <NotificationSettingsModal
        visible={isNotificationVisible}
        onClose={() => setIsNotificationVisible(false)}
      />

      {/* Hộp thoại biểu phí lưu kho trạm tủ thông minh */}
      <StoragePricingModal
        visible={isPricingVisible}
        onClose={() => setIsPricingVisible(false)}
      />

      {/* Hộp thoại lịch sử hóa đơn SePay */}
      <PaymentHistoryModal
        visible={isHistoryVisible}
        onClose={() => setIsHistoryVisible(false)}
      />
    </View>
  );
}
