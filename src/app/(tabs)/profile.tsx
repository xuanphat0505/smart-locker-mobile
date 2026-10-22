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
import { useProfileModals } from "@/hooks/useProfileModals";
import { COLORS } from "@/constants/theme";
import { MarqueeText, MarqueeTextRef } from "@/components/atoms";
import {
  SupportModal,
  GuideModal,
  NotificationSettingsModal,
  ResidentPassCard,
  PaymentGuideModal,
  PaymentHistoryModal,
  ProfileHeaderInfo,
  ProfileMenuList,
  OptionCard,
  OptionCardTile,
  OptionIconBadge,
  type ProfileMenuItem,
} from "@/components/molecules/profile";
import { safeImpact } from "@/utils/haptics";
import { isPassActive, getLockerInfoAlert } from "@/utils/profile.util";
import { getLockerStatusConfig } from "@/utils/badge-color";

type ProfileMenuId =
  | "notifications"
  | "security"
  | "support"
  | "report"
  | "guide"
  | "privacy"
  | "terms";

// Hai phím tiện ích thanh toán: mỗi phím mở hộp thoại cùng tên với id
const QUICK_ACTIONS = [
  {
    id: "history",
    icon: "receipt-outline",
    title: "Billing History",
    subtitle: "SePay receipts & statements",
  },
  {
    id: "paymentGuide",
    icon: "help-circle-outline",
    title: "Payment Guide",
    subtitle: "How to pay & what if short",
  },
] as const;

const MENU_ITEMS: readonly ProfileMenuItem<ProfileMenuId>[] = [
  {
    id: "notifications",
    label: "Notifications",
    icon: "notifications-outline",
  },
  {
    id: "security",
    label: "Security & 2FA",
    icon: "shield-checkmark-outline",
  },
  {
    id: "support",
    label: "Contact Management",
    icon: "call-outline",
  },
  {
    id: "report",
    label: "Report an Issue",
    icon: "flag-outline",
  },
  {
    id: "guide",
    label: "User Guide",
    icon: "help-circle-outline",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    icon: "lock-closed-outline",
  },
  {
    id: "terms",
    label: "Terms of Use",
    icon: "document-text-outline",
  },
];

// Màn hình quản lý thông tin tài khoản cá nhân và cài đặt ứng dụng dành cho cư dân
export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, fetchProfile } = useAuthStore();
  const { logout } = useAuth();
  const modals = useProfileModals();
  const [refreshing, setRefreshing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const buildingMarqueeRef = useRef<MarqueeTextRef>(null);
  const lockerStatusConfig = getLockerStatusConfig(
    user?.assignedLocker?.status,
  );

  // Chuyển hướng đến màn hình chi tiết hoặc đăng ký gói Citibox Pass
  const handlePressPass = () => {
    safeImpact();
    router.push("/subscription");
  };

  // Mở hộp thoại lịch sử hóa đơn SePay hoặc chi tiết biểu phí lưu kho 4 chặng
  const handlePressQuickAction = (id: (typeof QUICK_ACTIONS)[number]["id"]) => {
    safeImpact();
    modals.open(id);
  };

  // Xử lý điều hướng hoặc hiển thị hộp thoại tương ứng khi người dùng bấm vào một mục cài đặt
  const handlePressMenuItem = (itemId: ProfileMenuId) => {
    safeImpact();

    if (itemId === "security") {
      router.push("/security");
      return;
    }

    if (itemId === "report") {
      router.push("/issues/new");
      return;
    }

    if (itemId === "privacy" || itemId === "terms") {
      router.push(`/legal/${itemId}` as any);
      return;
    }

    modals.open(itemId);
  };

  // Tự động tải lại hồ sơ người dùng mới nhất từ máy chủ khi vào màn hình
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Làm mới thông tin hồ sơ tài khoản khi người dùng kéo màn hình
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    safeImpact();
    await fetchProfile();
    setRefreshing(false);
  }, [fetchProfile]);

  // Hiển thị thông tin chi tiết trạm tủ thông minh chỉ định cho căn hộ
  const handlePressLockerInfo = () => {
    safeImpact();
    const { title, message } = getLockerInfoAlert(
      user?.assignedLocker,
      user?.buildingName,
    );
    Alert.alert(title, message, [{ text: "Close", style: "cancel" }]);
  };

  // Chuyển đổi biểu tượng sáng tối (giao diện tối chưa được áp dụng)
  const handleToggleTheme = () => {
    safeImpact();
    setIsDarkMode((prev) => !prev);
  };

  // Xác nhận với người dùng trước khi thực hiện đăng xuất khỏi tài khoản
  const handleConfirmLogout = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);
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
            color="#0F172A"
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
        <ProfileHeaderInfo user={user} />

        {/* Mục: Gói cước và tiện ích thanh toán */}
        <View className="mt-2 mb-1">
          <Text className="text-[12px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
            CITIBOX PASS & BILLING
          </Text>

          {/* Thẻ đặc quyền cư dân Citibox Pass phong cách sáng tinh gọn */}
          <ResidentPassCard
            isActive={isPassActive(user)}
            expiresAt={user?.subscriptionExpiresAt}
            onPress={handlePressPass}
          />

          {/* Hàng phím tiện ích tra cứu hóa đơn và biểu phí tủ */}
          <View className="flex-row gap-2.5 mb-4">
            {QUICK_ACTIONS.map((action) => (
              <OptionCard
                key={action.id}
                onPress={() => handlePressQuickAction(action.id)}
                activeOpacity={0.82}
                className="flex-1 justify-between"
              >
                <OptionIconBadge icon={action.icon} />
                <View>
                  <Text
                    className="text-[13px] font-hanken-extrabold text-slate-900"
                    numberOfLines={1}
                  >
                    {action.title}
                  </Text>
                  <Text
                    className="text-[11px] font-geist text-slate-400 mt-0.5"
                    numberOfLines={1}
                  >
                    {action.subtitle}
                  </Text>
                </View>
              </OptionCard>
            ))}
          </View>
        </View>

        {/* Mục: Thông tin căn hộ */}
        <View className="mt-2 mb-2">
          <Text className="text-[12px] font-geist-bold text-slate-400 uppercase tracking-wider mb-2.5">
            APARTMENT DETAILS
          </Text>

          {/* 2 thẻ Tòa nhà & Căn hộ */}
          <View className="flex-row gap-2.5 mb-2.5">
            {/* Thẻ Tòa nhà với hiệu ứng cuộn ngang thông minh */}
            <OptionCardTile
              icon="business-outline"
              label="Building"
              onPress={() => buildingMarqueeRef.current?.triggerScroll()}
            >
              <MarqueeText
                ref={buildingMarqueeRef}
                text={user?.buildingName || "Not assigned"}
                className="text-[15px] font-hanken-extrabold text-slate-900"
              />
            </OptionCardTile>

            <OptionCardTile icon="home-outline" label="Apartment">
              <Text
                className="text-[15px] font-hanken-extrabold text-slate-900"
                numberOfLines={1}
              >
                {user?.apartment || "Not assigned"}
              </Text>
            </OptionCardTile>
          </View>

          {/* Thẻ trạm tủ chỉ định */}
          <OptionCard
            onPress={handlePressLockerInfo}
            activeOpacity={0.75}
            className="flex-row justify-between items-center"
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
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </OptionCard>
        </View>

        {/* Danh sách cài đặt & trợ giúp */}
        <ProfileMenuList items={MENU_ITEMS} onPressItem={handlePressMenuItem} />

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
        visible={modals.isOpen("support")}
        onClose={modals.close}
        buildingName={user?.buildingName}
        hotline={user?.buildingHotline}
        email={user?.buildingEmail}
      />

      {/* Hộp thoại hướng dẫn sử dụng các phương thức nhận hàng */}
      <GuideModal visible={modals.isOpen("guide")} onClose={modals.close} />

      {/* Hộp thoại cài đặt thông báo hệ thống */}
      <NotificationSettingsModal
        visible={modals.isOpen("notifications")}
        onClose={modals.close}
      />

      {/* Hộp thoại hướng dẫn thanh toán phí lưu kho */}
      <PaymentGuideModal
        visible={modals.isOpen("paymentGuide")}
        onClose={modals.close}
      />

      {/* Hộp thoại lịch sử hóa đơn SePay */}
      <PaymentHistoryModal
        visible={modals.isOpen("history")}
        onClose={modals.close}
      />
    </View>
  );
}
