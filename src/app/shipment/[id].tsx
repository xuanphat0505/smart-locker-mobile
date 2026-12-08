import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import * as Clipboard from "expo-clipboard";
import { useLockerStore } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { usePricingPolicy } from "@/hooks/payment";
import { getSubscriberFreeHours } from "@/utils/pricing";
import { GlowButton } from "@/components/atoms";
import { showErrorToast } from "@/config/toastConfig";
import { canUnlockShipment } from "@/utils/shipmentStatus";
import {
  buildPickupShareMessage,
  canSharePickupCode,
} from "@/utils/shipment-share";
import {
  TrackingTimeline,
  Package3DModal,
  generateTrackingSteps,
} from "@/components/molecules/shipments";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình chi tiết bưu phẩm chuẩn phong cách Citibox với dòng thời gian hành trình và nút mở tủ
export default function ShipmentDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const {
    shipments,
    fetchPackageDetail,
  } = useLockerStore(
    useShallow((state) => ({
      shipments: state.shipments,
      fetchPackageDetail: state.fetchPackageDetail,
    })),
  );
  const { policy } = usePricingPolicy();
  const [copied, setCopied] = useState(false);
  const [show3DModal, setShow3DModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const shipment = shipments.find((s) => s.id === params.id);

  // Tải chi tiết bưu phẩm từ Backend nếu chưa có trong cache hoặc khi màn hình mount
  const loadDetail = useCallback(async () => {
    if (!params.id) return;
    setLoading(true);
    setLoadError(null);
    try {
      await fetchPackageDetail(params.id);
    } catch {
      setLoadError("Unable to load parcel details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [params.id, fetchPackageDetail]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const canUnlock = shipment ? canUnlockShipment(shipment) : false;

  // Mở màn hình nhận hàng với mã OTP và thông tin tủ đồ
  const handleOpenPickup = () => {
    if (!shipment) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Heavy);
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode,
        locker: shipment.lockerCode,
        stationCode: shipment.stationCode,
      },
    });
  };

  // Mở modal kiểm tra mô hình 3D bưu phẩm và thông số chi tiết
  const handleOpen3DInspection = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setShow3DModal(true);
  };

  // Sao chép mã vận đơn bưu kiện vào bộ nhớ tạm
  const handleCopyTrackingCode = async () => {
    if (!shipment) return;
    try {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      await Clipboard.setStringAsync(shipment.trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };


  // Hỏi xác nhận rồi chia sẻ mã nhận hàng cho người đại diện, vì ai có mã đều mở được ngăn tủ
  const handleSharePickupCode = () => {
    if (!shipment) return;
    Alert.alert(
      "Share pickup code?",
      `Anyone with this code can open box ${shipment.lockerCode} and collect your parcel. Only share it with someone you trust.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Share",
          onPress: async () => {
            try {
              await Share.share({ message: buildPickupShareMessage(shipment) });
            } catch {
              showErrorToast("Unable to share", "Please try again in a moment.");
            }
          },
        },
      ],
    );
  };

  // Gọi điện tới số điện thoại tài xế giao hàng thực tế
  const handleCallShipper = () => {
    if (shipment?.shipperPhone) {
      Linking.openURL(`tel:${shipment.shipperPhone}`);
    } else {
      Alert.alert(
        "Contact Courier",
        "Shipper contact number is not available. Please contact building management.",
      );
    }
  };

  // Nhắn tin SMS tới số điện thoại tài xế giao hàng
  const handleSmsShipper = () => {
    if (shipment?.shipperPhone) {
      Linking.openURL(`sms:${shipment.shipperPhone}`);
    } else {
      Alert.alert(
        "Parcel Support",
        "Shipper contact number is not available. Please contact building management.",
      );
    }
  };

  // Màn hình trạng thái đang tải khi chưa có dữ liệu lần đầu
  if (loading && !shipment) {
    return (
      <View
        className="flex-1 bg-background items-center justify-center"
        style={{ paddingTop: insets.top }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-[13px] font-geist text-slate-400 mt-3">
          Loading parcel details…
        </Text>
      </View>
    );
  }

  // Màn hình trạng thái lỗi hoặc không tìm thấy bưu phẩm
  if (!shipment && (loadError || !loading)) {
    return (
      <View
        className="flex-1 bg-background items-center justify-center px-8"
        style={{ paddingTop: insets.top }}
      >
        <View className="w-16 h-16 rounded-full bg-slate-100 items-center justify-center mb-4">
          <Ionicons name="cube-outline" size={32} color={COLORS.onSurfaceSubtle} />
        </View>
        <Text className="text-[17px] font-hanken-extrabold text-slate-900 mb-2 text-center">
          Parcel not found
        </Text>
        <Text className="text-[13px] font-geist text-slate-400 text-center mb-6">
          {loadError || "This parcel may have already been picked up or is no longer available."}
        </Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="bg-primary px-6 py-3 rounded-full"
        >
          <Text className="text-[14px] font-hanken-bold text-white">
            Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // shipment đảm bảo khác null từ đây
  if (!shipment) return null;

  const remainingHours = Math.max(1, Math.round(shipment.expiresInMinutes / 60));
  const remainingDays = Math.max(1, Math.ceil(remainingHours / 24));
  const isPickedUp = shipment.status === "PICKED_UP";
  const isOverdue =
    shipment.status === "OVERDUE" ||
    shipment.status === "overdue" ||
    (shipment.expiredAt != null && new Date(shipment.expiredAt) < new Date());
  const trackingSteps = generateTrackingSteps(shipment);

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header đỉnh: Nút quay lại + Tiêu đề Details + Nút chia sẻ */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-slate-900">
          Details
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleSharePickupCode}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons name="share-social-outline" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: canUnlock ? 190 : 120 }}
      >
        {/* Khối 1: Thẻ thông tin ngăn tủ và hạn lưu bưu phẩm */}
        <View
          className="bg-white rounded-[26px] p-4 border border-slate-100 mb-5"
          style={SHADOW.card}
        >
          {/* Nhãn điểm giao nhận */}
          <View className="flex-row items-center justify-between bg-slate-50 px-3 py-1.5 rounded-full self-start mb-3 border border-slate-100">
            <Text className="text-[11px] font-geist-semibold text-slate-700 mr-2">
              {isPickedUp ? "Picked up from" : "Delivered to"} {shipment.buildingName}
            </Text>
            <Ionicons name="location-sharp" size={12} color={COLORS.primary} />
          </View>

          {/* Tên số ngăn tủ */}
          <Text className="text-[26px] font-hanken-extrabold text-slate-900 mb-1">
            Locker {shipment.lockerCode}
          </Text>

          {/* Dòng mã vận đơn kèm nút sao chép */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleCopyTrackingCode}
            className="flex-row items-center mb-3"
          >
            <Text className="text-[12px] font-geist text-slate-500 mr-1.5">
              Tracking ID: {shipment.trackingCode}
            </Text>
            <Ionicons
              name={copied ? "checkmark" : "copy-outline"}
              size={13}
              color={copied ? COLORS.success : "#64748B"}
            />
            {copied && (
              <Text className="text-[10px] font-geist text-success ml-1">
                Copied!
              </Text>
            )}
          </TouchableOpacity>

          {/* Thanh cảnh báo thời hạn lưu tủ hoặc thông báo đã nhận hàng */}
          {isPickedUp ? (
            <View className="bg-emerald-50 rounded-2xl p-2.5 flex-row items-center justify-between border border-emerald-100">
              <View className="flex-row items-center flex-1 mr-2">
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text className="text-[11px] font-hanken-bold text-emerald-800 ml-1.5 flex-1" numberOfLines={1}>
                  Parcel picked up successfully
                </Text>
              </View>
            </View>
          ) : (
            <View
              className={`${
                isOverdue ? "bg-red-50/70 border-red-100" : "bg-amber-50/60 border-amber-200"
              } rounded-2xl p-2.5 flex-row items-center justify-between border`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                <Ionicons
                  name={isOverdue ? "alert-circle" : "time"}
                  size={15}
                  color={isOverdue ? "#EF4444" : "#D97706"}
                />
                <Text
                  className={`text-[11px] font-hanken-bold ml-1.5 flex-1 ${
                    isOverdue ? "text-red-800" : "text-amber-900"
                  }`}
                  numberOfLines={1}
                >
                  {isOverdue
                    ? "Storage time expired. Please contact support."
                    : `You have ${remainingDays} day${remainingDays > 1 ? "s" : ""} left to pick up`}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  Alert.alert(
                    "Storage Policy",
                    `Storage is free for the first ${policy.t1Hours} hours, then fees apply. Pass members get ${getSubscriberFreeHours({ policy })} free hours and a reduced late fee. Parcels are moved to the warehouse after ${policy.t3Hours} hours. For extended storage, please contact building management.`,
                  )
                }
                className="bg-[#111315] px-3 py-1.5 rounded-full"
              >
                <Text className="text-[10px] font-hanken-extrabold text-white uppercase tracking-wider">
                  Learn More
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Khối 2: Thông số bưu kiện và phím mở 3D Inspection */}
        <View
          className="bg-white rounded-[22px] p-4 border border-slate-100 mb-5"
          style={SHADOW.card}
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-10 h-10 rounded-2xl bg-slate-100 items-center justify-center mr-3 border border-slate-200">
                <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                  Parcel Specifications
                </Text>
                <Text className="text-[11px] font-geist text-slate-400">
                  Parcel size {shipment.lockerSize} • {shipment.weight}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpen3DInspection}
              className="flex-row items-center bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200"
            >
              <Ionicons name="scan-outline" size={13} color={COLORS.primary} />
              <Text className="text-[11px] font-hanken-bold text-primary ml-1">
                3D View
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quy cách kích thước và niêm phong */}
          <View className="flex-row items-center justify-between bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <View className="items-center flex-1 border-r border-slate-200/70">
              <Text className="text-[10px] font-geist text-slate-400 uppercase">
                Max Dimensions
              </Text>
              <Text className="text-[12px] font-hanken-bold text-slate-700 mt-0.5">
                {shipment.dimensions}
              </Text>
            </View>

            <View className="items-center flex-1 border-r border-slate-200/70">
              <Text className="text-[10px] font-geist text-slate-400 uppercase">
                Parcel Size
              </Text>
              <Text className="text-[12px] font-hanken-bold text-slate-700 mt-0.5">
                {shipment.lockerSize}
              </Text>
            </View>

            <View className="items-center flex-1">
              <Text className="text-[10px] font-geist text-slate-400 uppercase">
                Security
              </Text>
              <Text className="text-[12px] font-hanken-bold text-emerald-600 mt-0.5">
                Sealed
              </Text>
            </View>
          </View>
        </View>

        {/* Khối 3: Dòng thời gian hành trình Tracking (sinh động theo dữ liệu thực) */}
        <View className="mb-5">
          <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-3">
            Tracking
          </Text>
          <TrackingTimeline steps={trackingSteps} />
        </View>

        {/* Khối 4: Thông tin đơn vị giao hàng Order details */}
        <View className="mb-5">
          <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-3">
            Order details
          </Text>
          <View
            className="bg-white rounded-[22px] p-4 border border-slate-100"
            style={SHADOW.card}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-11 h-11 rounded-2xl bg-amber-50 items-center justify-center mr-3 border border-amber-100">
                  <Ionicons name="bus" size={20} color="#D97706" />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                    {shipment.carrier}
                  </Text>
                  <Text className="text-[11px] font-geist text-slate-400">
                    {shipment.shipperName
                      ? `Delivered by ${shipment.shipperName}`
                      : "Delivered by courier"}
                  </Text>
                </View>
              </View>

              {/* Hai phím gọi điện và nhắn tin liên hệ tài xế */}
              <View className="flex-row gap-2">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleCallShipper}
                  className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 items-center justify-center"
                >
                  <Ionicons name="call-outline" size={15} color="#334155" />
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleSmsShipper}
                  className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 items-center justify-center"
                >
                  <Ionicons name="chatbubble-outline" size={15} color="#334155" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Ghi chú tài xế để lại cho cư dân, nằm chung thẻ với tài xế và chỉ hiện khi có nội dung */}
            {!!shipment.note && (
              <View className="flex-row items-start border-t border-slate-100 mt-3 pt-3">
                <Ionicons name="document-text-outline" size={16} color="#64748B" />
                <View className="flex-1 ml-2">
                  <Text className="text-[10px] font-geist text-slate-400 uppercase">
                    Courier Note
                  </Text>
                  <Text className="text-[12px] font-hanken text-slate-700 mt-0.5">
                    {shipment.note}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Nút hành động chính cố định ở chân màn hình: Pick Up Now */}
      {canUnlock && (
        <View
          className="absolute bottom-0 left-0 right-0 px-5 pt-3 pb-6 bg-white/95 border-t border-slate-100"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <GlowButton
            variant="dark"
            title="Pick Up Now"
            onPress={handleOpenPickup}
            size="lg"
            className="rounded-full"
            icon={<Ionicons name="lock-open-outline" size={20} color={COLORS.onPrimary} />}
          />

          {/* Phím phụ: gửi mã nhận hàng cho người đại diện, chỉ hiện khi kiện còn trong tủ và có mã OTP */}
          {canSharePickupCode(shipment) && (
            <GlowButton
              variant="secondary"
              title="Share pickup code"
              onPress={handleSharePickupCode}
              size="md"
              className="rounded-full mt-2.5"
              icon={
                <Ionicons
                  name="share-social-outline"
                  size={18}
                  color={COLORS.onSurface}
                />
              }
            />
          )}
        </View>
      )}

      {/* Modal kiểm tra mô hình 3D bưu phẩm */}
      <Package3DModal
        visible={show3DModal}
        onClose={() => setShow3DModal(false)}
        shipment={shipment}
      />
    </View>
  );
}
