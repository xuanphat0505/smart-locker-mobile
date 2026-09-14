import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { useLockerStore } from "@/store/useLockerStore";
import { TrackingTimeline, Package3DModal } from "@/components/molecules/shipments";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình chi tiết bưu phẩm chuẩn phong cách Citibox với dòng thời gian hành trình và nút mở tủ
export default function ShipmentDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { shipments } = useLockerStore();
  const [copied, setCopied] = useState(false);
  const [show3DModal, setShow3DModal] = useState(false);

  const shipment = shipments.find((s) => s.id === params.id) || shipments[0];
  const canUnlock =
    shipment.status === "ready" ||
    shipment.status === "WAITING_FOR_PICKUP" ||
    shipment.status === "overdue" ||
    shipment.status === "OVERDUE";

  // Mở màn hình nhận hàng với mã OTP và thông tin tủ đồ
  const handleOpenPickup = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
    router.push({
      pathname: "/locker/pickup",
      params: {
        id: shipment.id,
        otp: shipment.otpCode || "788011",
        locker: shipment.lockerCode || "01",
        stationCode: shipment.stationCode || "LK-S101-01",
      },
    });
  };

  // Mở modal kiểm tra mô hình 3D bưu phẩm và thông số chi tiết
  const handleOpen3DInspection = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setShow3DModal(true);
  };

  // Sao chép mã vận đơn bưu kiện vào bộ nhớ tạm
  const handleCopyTrackingCode = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Clipboard.setStringAsync(shipment.trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // Chia sẻ thông tin bưu phẩm qua ứng dụng khác
  const handleShare = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Share.share({
        message: `Tracking ID: ${shipment.trackingCode} at Locker #${shipment.lockerCode}`,
      });
    } catch {}
  };

  // Yêu cầu gia hạn thêm thời gian lưu trữ kiện hàng
  const handleExtendDays = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    Alert.alert(
      "Extend Storage",
      "Do you want to extend 24 hours of locker storage for this parcel?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () =>
            Alert.alert(
              "Success",
              "Locker storage extended by 24 hours.",
            ),
        },
      ],
    );
  };

  const remainingHours = Math.max(
    1,
    Math.round(shipment.expiresInMinutes / 60),
  );
  const remainingDays = Math.max(1, Math.ceil(remainingHours / 24));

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
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-slate-900">
          Details
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleShare}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons name="share-social-outline" size={18} color="#0F172A" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
      >
        {/* Khối 1: Thẻ thông tin ngăn tủ và hạn lưu bưu phẩm */}
        <View
          className="bg-white rounded-[26px] p-4 border border-slate-100 mb-5"
          style={SHADOW.card}
        >
          {/* Nhãn điểm giao nhận */}
          <View className="flex-row items-center justify-between bg-slate-50 px-3 py-1.5 rounded-full self-start mb-3 border border-slate-100">
            <Text className="text-[11px] font-geist-semibold text-slate-700 mr-2">
              🚚 Delivered to {shipment.buildingName || "Smart Locker Tower"}
            </Text>
            <Ionicons name="location-sharp" size={12} color={COLORS.primary} />
          </View>

          {/* Tên số ngăn tủ */}
          <Text className="text-[26px] font-hanken-extrabold text-slate-900 mb-1">
            Locker {shipment.lockerCode || "2"}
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

          {/* Thanh cảnh báo thời hạn lưu tủ kèm nút gia hạn */}
          <View className="bg-red-50/60 rounded-2xl p-2.5 flex-row items-center justify-between border border-red-100">
            <View className="flex-row items-center flex-1 mr-2">
              <Ionicons name="alert-circle" size={15} color="#EF4444" className="mr-1.5" />
              <Text className="text-[11px] font-hanken-bold text-slate-800 ml-1.5 flex-1" numberOfLines={1}>
                You have {remainingDays} day{remainingDays > 1 ? "s" : ""} left to pick up
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleExtendDays}
              className="bg-[#111315] px-3 py-1.5 rounded-full"
            >
              <Text className="text-[10px] font-hanken-extrabold text-white uppercase tracking-wider">
                Extend Days
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Khối 2: Thông số bưu kiện và phím mở 3D Inspection */}
        <View
          className="bg-white rounded-[22px] p-4 border border-slate-100 mb-5"
          style={SHADOW.card}
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-10 h-10 rounded-2xl bg-blue-50 items-center justify-center mr-3 border border-blue-100">
                <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                  Parcel Specifications
                </Text>
                <Text className="text-[11px] font-geist text-slate-400">
                  Tier {shipment.lockerSize || "M"} • {shipment.weight || "1.2 kg"}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpen3DInspection}
              className="flex-row items-center bg-blue-50/80 px-3 py-1.5 rounded-full border border-blue-100"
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
                Dimensions
              </Text>
              <Text className="text-[12px] font-hanken-bold text-slate-700 mt-0.5">
                {shipment.dimensions || "25 × 18 × 12 cm"}
              </Text>
            </View>

            <View className="items-center flex-1 border-r border-slate-200/70">
              <Text className="text-[10px] font-geist text-slate-400 uppercase">
                Slot Tier
              </Text>
              <Text className="text-[12px] font-hanken-bold text-slate-700 mt-0.5">
                {shipment.lockerSize || "M"} (Standard)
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

        {/* Khối 3: Dòng thời gian hành trình Tracking */}
        <View className="mb-5">
          <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-3">
            Tracking
          </Text>
          <TrackingTimeline />
        </View>

        {/* Khối 4: Thông tin đơn vị giao hàng Order details */}
        <View className="mb-5">
          <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-3">
            Order details
          </Text>
          <View
            className="bg-white rounded-[22px] p-4 border border-slate-100 flex-row items-center justify-between"
            style={SHADOW.card}
          >
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-11 h-11 rounded-2xl bg-amber-50 items-center justify-center mr-3 border border-amber-100">
                <Ionicons name="bus" size={20} color="#D97706" />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-hanken-extrabold text-slate-900">
                  {shipment.carrier || "Sending Express"}
                </Text>
                <Text className="text-[11px] font-geist text-slate-400">
                  Delivered by
                </Text>
              </View>
            </View>

            {/* Hai phím gọi điện và nhắn tin liên hệ */}
            <View className="flex-row gap-2">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => Alert.alert("Contact Courier", "Connecting to courier support hotline...")}
                className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 items-center justify-center"
              >
                <Ionicons name="call-outline" size={15} color="#334155" />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => Alert.alert("Parcel Support", "Opening customer support chat...")}
                className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 items-center justify-center"
              >
                <Ionicons name="chatbubble-outline" size={15} color="#334155" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Nút hành động chính cố định ở chân màn hình: Pick Up Now */}
      {canUnlock && (
        <View
          className="absolute bottom-0 left-0 right-0 px-5 pt-3 pb-6 bg-white/95 border-t border-slate-100"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleOpenPickup}
            className="w-full bg-primary py-4 rounded-full items-center justify-center"
            style={SHADOW.tactile}
          >
            <Text className="text-[16px] font-hanken-extrabold text-white tracking-wide">
              Pick Up Now
            </Text>
          </TouchableOpacity>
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
