import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";
import * as Clipboard from "expo-clipboard";
import { COLORS } from "@/constants/theme";
import { formatRelativeTime } from "@/utils/format";
import { getCategoryBadge } from "@/utils/badge-color";
import {
  filterNotifications,
  useNotificationStore,
} from "@/store/useNotificationStore";
import {
  NotificationItem,
  NotificationFilterType,
} from "@/types/notification.interface";
import { BottomSheetModal } from "@/components/molecules/common";
import { showSuccessToast } from "@/config/toastConfig";

interface NotificationBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onOpenPickup?: (pkg: {
    id: string;
    otpCode?: string;
    lockerCode?: string;
    stationCode?: string;
  }) => void;
}

// Danh sách các tab lọc thông báo
const FILTER_TABS: { id: NotificationFilterType; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "UNREAD", label: "Unread" },
  { id: "PACKAGE", label: "Parcels" },
  { id: "SYSTEM", label: "System" },
];

// Chỉ thông báo phần cứng mới dùng màu cảnh báo, các loại còn lại giữ tông trung tính
const getCategoryIconColor = (category: string): string =>
  category === "HARDWARE" ? COLORS.error : "#475569";

// Thanh chọn bộ lọc dạng phân đoạn, đồng bộ với các hộp thoại thanh toán
const FilterTabs: React.FC<{
  active: NotificationFilterType;
  unreadCount: number;
  onChange: (id: NotificationFilterType) => void;
}> = ({ active, unreadCount, onChange }) => (
  <View className="flex-row bg-slate-100 rounded-xl p-1 mb-3">
    {FILTER_TABS.map((tab) => {
      const isActive = active === tab.id;
      return (
        <TouchableOpacity
          key={tab.id}
          activeOpacity={0.8}
          onPress={() => {
            safeImpact(Haptics.ImpactFeedbackStyle.Light);
            onChange(tab.id);
          }}
          className={`flex-1 py-2 rounded-lg items-center ${isActive ? "bg-white" : ""}`}
        >
          <Text
            className={`text-[12px] ${
              isActive
                ? "font-hanken-bold text-slate-900"
                : "font-geist text-slate-500"
            }`}
          >
            {tab.id === "UNREAD" && unreadCount > 0
              ? `${tab.label} (${unreadCount})`
              : tab.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

// Bảng trượt thông báo từ đáy màn hình, tông trung tính đồng bộ với các hộp thoại hồ sơ
export default function NotificationBottomSheet({
  visible,
  onClose,
  onOpenPickup,
}: NotificationBottomSheetProps) {
  const notifications = useNotificationStore((state) => state.notifications);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const isLoading = useNotificationStore((state) => state.isLoading);
  const isRefreshing = useNotificationStore((state) => state.isRefreshing);
  const activeFilter = useNotificationStore((state) => state.activeFilter);
  const setActiveFilter = useNotificationStore(
    (state) => state.setActiveFilter,
  );
  const refresh = useNotificationStore((state) => state.refresh);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const deleteNotification = useNotificationStore(
    (state) => state.deleteNotification,
  );

  const filteredNotifications = useMemo(
    () => filterNotifications(notifications, activeFilter),
    [notifications, activeFilter],
  );

  // Tải lại danh sách mỗi lần mở bảng để không hiển thị dữ liệu cũ
  useEffect(() => {
    if (visible) {
      useNotificationStore.getState().fetchNotifications();
    }
  }, [visible]);

  // Xử lý sao chép mã OTP vào bộ nhớ tạm kèm phản hồi rung và thông báo
  const handleCopyOtp = async (otp?: string) => {
    if (!otp) return;
    try {
      await Clipboard.setStringAsync(otp);
      safeNotification(Haptics.NotificationFeedbackType.Success);
      showSuccessToast("Code copied");
    } catch {}
  };

  // Xử lý mở màn hình nhận hàng trực tiếp từ thông báo bưu kiện
  const handleQuickPickup = (item: NotificationItem) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);

    markAsRead(item.id);
    onClose();

    if (onOpenPickup) {
      onOpenPickup({
        id: item.metadata?.packageId || item.id,
        otpCode: item.metadata?.pinCode,
        lockerCode: item.metadata?.boxNumber
          ? String(item.metadata.boxNumber)
          : "01",
        stationCode: item.metadata?.lockerCode || "LK-S101-01",
      });
    }
  };

  // Render một thẻ thông báo: chưa đọc nền trắng viền đậm kèm chấm, đã đọc nền xám nhạt
  const renderNotificationCard = ({ item }: { item: NotificationItem }) => {
    const badge = getCategoryBadge(item.category);
    const pinCode = item.metadata?.pinCode;
    const boxNumber = item.metadata?.boxNumber;
    const hasOtp = item.category === "PACKAGE" && !!pinCode;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => markAsRead(item.id)}
        accessibilityLabel={`${badge.label} notification${item.isRead ? "" : ", unread"}`}
        className={`rounded-2xl p-4 mb-3 border ${
          item.isRead
            ? "bg-slate-50 border-slate-100"
            : "bg-white border-slate-300"
        }`}
      >
        <View className="flex-row items-start">
          <View className="w-9 h-9 rounded-xl bg-white border border-slate-100 items-center justify-center mr-3">
            <Ionicons
              name={badge.icon}
              size={17}
              color={getCategoryIconColor(item.category)}
            />
          </View>

          <View className="flex-1">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 flex-row items-center mr-2">
                {!item.isRead && (
                  <View className="w-2 h-2 rounded-full bg-slate-900 mr-1.5" />
                )}
                <Text
                  numberOfLines={2}
                  className={`flex-1 text-[14px] ${
                    item.isRead
                      ? "font-hanken-bold text-slate-600"
                      : "font-hanken-extrabold text-slate-900"
                  }`}
                >
                  {item.title || badge.label}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => deleteNotification(item.id)}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                accessibilityLabel="Delete notification"
              >
                <Ionicons name="trash-outline" size={15} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            <Text className="text-[11px] font-geist text-slate-400 mt-0.5">
              {badge.label}, {formatRelativeTime(item.createdAt)}
            </Text>

            <Text className="text-[12px] font-geist text-slate-500 leading-5 mt-2">
              {item.message}
            </Text>
          </View>
        </View>

        {/* Dải mã OTP và nút mở ngăn tủ cho thông báo bưu kiện */}
        {hasOtp && (
          <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-slate-200/60">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => handleCopyOtp(pinCode)}
              accessibilityLabel="Copy pickup code"
              className="flex-row items-center"
            >
              <View>
                <Text className="text-[10px] font-geist text-slate-400">
                  Pickup code
                </Text>
                <Text className="text-[16px] font-geist-bold text-slate-900 tracking-[2px] mt-0.5">
                  {pinCode}
                </Text>
              </View>
              <Ionicons
                name="copy-outline"
                size={14}
                color={COLORS.onSurfaceSubtle}
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleQuickPickup(item)}
              className="flex-row items-center bg-slate-900 px-4 py-2.5 rounded-xl"
            >
              <Ionicons name="lock-open-outline" size={13} color={COLORS.onPrimary} />
              <Text className="text-[12px] font-hanken-bold text-white ml-1.5">
                {boxNumber ? `Open box ${boxNumber}` : "Open box"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Nội dung trạng thái trống theo bộ lọc đang chọn
  const emptyCopy =
    activeFilter === "UNREAD"
      ? { title: "You are all caught up", hint: "No unread notifications." }
      : {
          title: "No notifications yet",
          hint: "Parcel arrivals and account updates will show up here.",
        };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Notifications"
      subtitle={unreadCount > 0 ? `${unreadCount} unread` : "Nothing new"}
      showCloseButton
      containerClassName="h-[84%]"
    >
      {({ dismiss }) => (
        <View className="flex-1">
          <FilterTabs
            active={activeFilter}
            unreadCount={unreadCount}
            onChange={setActiveFilter}
          />

          <View className="flex-1">
            {isLoading ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text className="text-[13px] font-geist text-slate-400 mt-3">
                  Loading notifications...
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredNotifications}
                keyExtractor={(item) => item.id}
                renderItem={renderNotificationCard}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={refresh}
                    tintColor={COLORS.primary}
                    colors={["#0F172A"]}
                  />
                }
                ListEmptyComponent={
                  <View className="py-16 items-center justify-center">
                    <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-3">
                      <Ionicons
                        name="notifications-off-outline"
                        size={26}
                        color={COLORS.onSurfaceSubtle}
                      />
                    </View>
                    <Text className="text-[15px] font-hanken-extrabold text-slate-800">
                      {emptyCopy.title}
                    </Text>
                    <Text className="text-[12px] font-geist text-slate-400 mt-1 text-center px-6">
                      {emptyCopy.hint}
                    </Text>
                  </View>
                }
              />
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={unreadCount > 0 ? markAllAsRead : dismiss}
            className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center mt-2"
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              {unreadCount > 0 ? "Mark all as read" : "Close"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </BottomSheetModal>
  );
}
