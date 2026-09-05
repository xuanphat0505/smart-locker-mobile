import React, { useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  PanResponder,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "@/constants/theme";
import { formatRelativeTime } from "@/utils/format";
import { getCategoryBadge } from "@/utils/notification.helper";
import { useNotifications } from "@/hooks/useNotifications";
import {
  NotificationItem,
  NotificationFilterType,
} from "@/types/notification.interface";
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

// Bảng trượt thông báo từ đáy màn hình theo phong cách công nghiệp Hallmark
export default function NotificationBottomSheet({
  visible,
  onClose,
  onOpenPickup,
}: NotificationBottomSheetProps) {
  const {
    filteredNotifications,
    unreadCount,
    isLoading,
    isRefreshing,
    activeFilter,
    setActiveFilter,
    refresh,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Nhận diện cử chỉ vuốt xuống trên thanh kéo để đóng bảng trượt
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 8,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 45 || gestureState.vy > 0.4) {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch {}
          onClose();
        }
      },
    }),
  ).current;

  // Xử lý thông báo mã OTP nhận hàng kèm phản hồi rung
  const handleCopyOtp = (otp?: string) => {
    if (!otp) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    showSuccessToast("Mã OTP nhận hàng", `Mã: ${otp}`);
  };

  // Xử lý mở màn hình nhận hàng trực tiếp từ thông báo bưu kiện
  const handleQuickPickup = (item: NotificationItem) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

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

  // Render một thẻ thông báo chuẩn phong cách Industrial Basalt & Signal Amber
  const renderNotificationCard = ({ item }: { item: NotificationItem }) => {
    const badge = getCategoryBadge(item.category);
    const isPackage = item.category === "PACKAGE";
    const boxNumber = item.metadata?.boxNumber;
    const pinCode = item.metadata?.pinCode;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => markAsRead(item.id)}
        className={`mb-3 p-4 rounded-2xl border ${
          item.isRead
            ? "bg-surface border-outline"
            : "bg-surface-elevated border-outline-focus"
        }`}
        style={SHADOW.card}
      >
        {/* Hàng trên: Badge danh mục, Thời gian mono và Nút xóa */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
            <View
              className={`flex-row items-center px-2 py-0.5 rounded border mr-2 ${badge.bg} ${badge.border}`}
            >
              <Ionicons
                name={badge.icon}
                size={11}
                color={
                  badge.text === "text-primary"
                    ? COLORS.primary
                    : badge.text === "text-success"
                      ? COLORS.success
                      : badge.text === "text-error"
                        ? COLORS.error
                        : COLORS.info
                }
              />
              <Text
                className={`text-[10px] font-geist-semibold tracking-[0.4px] ml-1 ${badge.text}`}
              >
                {badge.label}
              </Text>
            </View>

            {!item.isRead && (
              <View className="flex-row items-center bg-primary/20 px-1.5 py-0.5 rounded-full border border-primary/40">
                <View className="w-1.5 h-1.5 rounded-full bg-primary mr-1" />
                <Text className="text-[9px] font-geist-semibold text-primary">
                  MỚI
                </Text>
              </View>
            )}
          </View>

          <View className="flex-row items-center">
            <Text className="text-[11px] font-geist text-on-surface-subtle mr-2">
              {formatRelativeTime(item.createdAt)}
            </Text>
            <TouchableOpacity
              onPress={() => deleteNotification(item.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="p-1"
            >
              <Ionicons
                name="trash-outline"
                size={14}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tiêu đề và nội dung thông báo */}
        <Text
          className={`text-[14px] font-hanken-extrabold mb-1 ${
            item.isRead ? "text-white/90" : "text-white"
          }`}
        >
          {item.title}
        </Text>
        <Text className="text-[12px] font-hanken text-on-surface-variant leading-5">
          {item.message}
        </Text>

        {/* Thanh hành động nhanh vật lý dành cho bưu kiện có mã OTP */}
        {isPackage && pinCode && (
          <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-outline-variant">
            {/* Chip hiển thị mã OTP kèm nút bấm sao chép */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleCopyOtp(pinCode)}
              className="flex-row items-center bg-surface-highlight px-3 py-1.5 rounded-lg border border-outline"
            >
              <Text className="text-[11px] font-geist text-on-surface-variant mr-1.5">
                MÃ OTP:
              </Text>
              <Text className="text-[13px] font-geist-bold text-white tracking-[1.5px] mr-1.5">
                {pinCode}
              </Text>
              <Ionicons
                name="copy-outline"
                size={12}
                color={COLORS.onSurfaceVariant}
              />
            </TouchableOpacity>

            {/* Nút bấm vật lý trực tiếp mở ngăn tủ */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleQuickPickup(item)}
              className="flex-row items-center bg-primary px-3 py-1.5 rounded-lg border border-primaryHover"
              style={SHADOW.tactile}
            >
              <Ionicons name="flash" size={12} color="#FFFFFF" />
              <Text className="text-[12px] font-hanken-bold text-white ml-1">
                {boxNumber ? `Mở Ngăn #${boxNumber}` : "Mở Ngăn Tủ"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Danh sách các tab lọc thông báo
  const filterTabs: { id: NotificationFilterType; label: string }[] = [
    { id: "ALL", label: "Tất cả" },
    {
      id: "UNREAD",
      label: `Chưa đọc${unreadCount > 0 ? ` (${unreadCount})` : ""}`,
    },
    { id: "PACKAGE", label: "Bưu kiện" },
    { id: "SYSTEM", label: "Hệ thống" },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/70">
        {/* Nền mờ cho phép chạm ra ngoài để đóng */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View className="flex-1" />
        </TouchableWithoutFeedback>

        {/* Khung Bottom Sheet chính */}
        <View
          className="h-[84%] bg-background-elevated rounded-t-3xl border-t border-x border-outline overflow-hidden flex-col"
          style={SHADOW.card}
        >
          {/* Vùng thanh cầm kéo hỗ trợ vuốt xuống để đóng */}
          <View
            {...panResponder.panHandlers}
            className="w-full pt-3 pb-2 items-center bg-background-elevated"
          >
            <View className="w-12 h-1 bg-outline rounded-full" />
          </View>

          {/* Thanh tiêu đề đỉnh của Bottom Sheet */}
          <View className="flex-row items-center justify-between px-5 pb-3 border-b border-outline">
            <View className="flex-row items-center">
              <Text className="text-[20px] font-hanken-extrabold text-white mr-2">
                Thông Báo
              </Text>
              {unreadCount > 0 && (
                <View className="bg-primary/15 border border-primary/40 px-2 py-0.5 rounded-full">
                  <Text className="text-[11px] font-geist-semibold text-primary">
                    {unreadCount} mới
                  </Text>
                </View>
              )}
            </View>

            <View className="flex-row items-center gap-2">
              {unreadCount > 0 && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={markAllAsRead}
                  className="flex-row items-center bg-surface px-2.5 py-1.5 rounded-lg border border-outline"
                >
                  <Ionicons
                    name="checkmark-done-outline"
                    size={13}
                    color={COLORS.primary}
                  />
                  <Text className="text-[11px] font-hanken-bold text-primary ml-1">
                    Đã đọc
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-surface justify-center items-center border border-outline"
              >
                <Ionicons name="close" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Thanh nút lọc danh mục dạng trượt ngang */}
          <View className="flex-row px-5 py-3 border-b border-outline gap-2 bg-background">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch {}
                    setActiveFilter(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg border ${
                    isActive
                      ? "bg-primary border-primary"
                      : "bg-surface border-outline"
                  }`}
                >
                  <Text
                    className={`text-[11px] ${
                      isActive
                        ? "font-hanken-bold text-white"
                        : "font-hanken text-on-surface-variant"
                    }`}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Danh sách thẻ thông báo */}
          <View className="flex-1 px-5 pt-3">
            {isLoading ? (
              <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text className="text-[12px] font-hanken text-on-surface-variant mt-2">
                  Đang tải thông báo...
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredNotifications}
                keyExtractor={(item) => item.id}
                renderItem={renderNotificationCard}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 30 }}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={refresh}
                    tintColor={COLORS.primary}
                    colors={[COLORS.primary]}
                  />
                }
                ListEmptyComponent={
                  <View className="py-14 items-center justify-center">
                    <View className="w-14 h-14 rounded-2xl bg-surface justify-center items-center mb-3 border border-outline">
                      <Ionicons
                        name="mail-open-outline"
                        size={28}
                        color={COLORS.onSurfaceSubtle}
                      />
                    </View>
                    <Text className="text-[15px] font-hanken-bold text-white mb-1">
                      Hộp Thư Sạch Sẽ
                    </Text>
                    <Text className="text-[12px] font-hanken text-on-surface-variant text-center max-w-[240px]">
                      {activeFilter === "UNREAD"
                        ? "Bạn không có thông báo chưa đọc nào."
                        : "Hiện tại bạn không có thông báo nào cần xử lý."}
                    </Text>
                  </View>
                }
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
