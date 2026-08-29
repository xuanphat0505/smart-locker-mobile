import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useLockerStore } from "@/store/useLockerStore";
import { StatusChip, GlowButton } from "@/components/atoms/";
import { COLORS, SHADOW } from "@/constants/theme";

interface TimelineStep {
  title: string;
  time: string;
  location: string;
  isCompleted: boolean;
  isActive: boolean;
}

// Màn hình chi tiết bưu phẩm và dòng thời gian vận chuyển Logistics thời gian thực
export default function ShipmentDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { shipments } = useLockerStore();

  const shipment = shipments.find((s) => s.id === params.id) || shipments[0];
  const canUnlock =
    (shipment.status === "ready" || shipment.status === "overdue") &&
    shipment.lockerCode !== "Quầy Lễ Tân";
  const isRelocated = shipment.status === "relocated";

  // Danh sách các bước lộ trình giao nhận bưu phẩm theo ngữ cảnh trạm tủ
  const timelineSteps: TimelineStep[] = [
    {
      title: "Shipper tiếp nhận bưu phẩm",
      time: "Hôm qua, 14:20",
      location: "Khu vực giao nhận chung cư Green Park",
      isCompleted: true,
      isActive: false,
    },
    {
      title: `Shipper đã gửi vào Ngăn tủ #${shipment.lockerCode}`,
      time: shipment.createdAt,
      location: `Trạm Tủ Green Park (${shipment.tower})`,
      isCompleted: true,
      isActive: false,
    },
    ...(shipment.status === "overdue"
      ? [
          {
            title: "Cảnh báo: Bưu phẩm quá hạn lưu tủ (>24h)",
            time: "Hôm nay",
            location: `Vẫn lưu tại Ngăn #${shipment.lockerCode} — Vui lòng nhận sớm`,
            isCompleted: false,
            isActive: true,
          },
        ]
      : []),
    ...(isRelocated
      ? [
          {
            title: "BQL đã chuyển về Quầy Lễ Tân Tòa A",
            time: "Hôm nay",
            location: "Kho giữ đồ quá hạn sảnh chính Tòa A",
            isCompleted: false,
            isActive: true,
          },
        ]
      : []),
    ...(shipment.status === "ready"
      ? [
          {
            title: "Cư dân mở tủ nhận bưu phẩm",
            time: "Đang chờ cư dân nhập mã OTP",
            location: `Trạm Tủ Green Park — Ngăn #${shipment.lockerCode}`,
            isCompleted: false,
            isActive: true,
          },
        ]
      : []),
    ...(shipment.status === "delivered"
      ? [
          {
            title: "Cư dân đã mở tủ nhận hàng thành công",
            time: "Đã hoàn tất",
            location: `Trạm Tủ Green Park — Ngăn #${shipment.lockerCode}`,
            isCompleted: true,
            isActive: false,
          },
        ]
      : []),
  ];

  // Gọi điện nhanh cho Shipper
  const handleCallShipper = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Linking.openURL("tel:0912345678");
    } catch {}
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề */}
      <View className="flex-row items-center justify-between px-4 pb-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text className="text-[17px] font-hanken-bold text-white">
          Chi Tiết Bưu Phẩm
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {/* Thẻ tổng quan bưu phẩm Dark Card */}
        <View
          className="bg-surface rounded-xl p-4.5 border border-outline mb-4"
          style={SHADOW.card}
        >
          <View className="flex-row items-center">
            <View className="w-11 h-11 rounded-md bg-surface-elevated justify-center items-center mr-3 border border-outline">
              <Ionicons name="cube" size={24} color={COLORS.primary} />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-[16px] font-hanken-bold text-white mb-0.5">
                {shipment.title}
              </Text>
              <Text className="text-[12px] font-geist text-on-surface-variant">
                {shipment.trackingCode}
              </Text>
            </View>
            <StatusChip status={shipment.status} size="sm" />
          </View>

          <View className="h-[1px] bg-outline-variant my-3.5" />

          {/* Chi tiết thông số */}
          <View className="flex-row flex-wrap justify-between">
            <View className="w-[48%] mb-2.5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-0.5">
                Vị trí tủ
              </Text>
              <Text className="text-[13px] font-geist-semibold text-white">
                Ngăn #{shipment.lockerCode} ({shipment.lockerSize})
              </Text>
            </View>
            <View className="w-[48%] mb-2.5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-0.5">
                Trọng lượng
              </Text>
              <Text className="text-[13px] font-geist-semibold text-white">
                {shipment.weight || "1.2 kg"}
              </Text>
            </View>
            <View className="w-[48%] mb-2.5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-0.5">
                Đơn vị giao
              </Text>
              <Text className="text-[13px] font-geist-semibold text-white">
                {shipment.carrier}
              </Text>
            </View>
            <View className="w-[48%] mb-2.5">
              <Text className="text-[11px] font-hanken text-on-surface-subtle mb-0.5">
                Thời gian
              </Text>
              <Text className="text-[13px] font-geist-semibold text-white">
                {shipment.createdAt}
              </Text>
            </View>
          </View>
        </View>

        {/* Thẻ liên hệ người giao hàng (Courier Contact) */}
        <View className="bg-surface rounded-xl p-4 border border-outline mb-5">
          <View className="flex-row items-center">
            <View className="w-11 h-11 rounded-full bg-surface-elevated justify-center items-center mr-3">
              <Ionicons name="person" size={20} color={COLORS.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-hanken-bold text-white mb-0.5">
                Nguyễn Văn Giao
              </Text>
              <Text className="text-[12px] font-hanken text-on-surface-variant">
                Shipper Phụ Trách Tuyến Tòa A
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCallShipper}
              className="w-9.5 h-9.5 rounded-full bg-primary justify-center items-center"
              style={SHADOW.glowOrange}
            >
              <Ionicons name="call" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Dòng thời gian trạng thái vận chuyển (Courier Status Timeline) */}
        <View className="bg-surface rounded-xl p-4.5 border border-outline mb-6">
          <Text className="text-[15px] font-hanken-bold text-white mb-4">
            Hành Trình Vận Chuyển
          </Text>

          {timelineSteps.map((step, index) => {
            const isLast = index === timelineSteps.length - 1;

            return (
              <View key={index} className="flex-row mb-1">
                {/* Cột hiển thị Node và Line */}
                <View className="items-center w-6 mr-3">
                  <View
                    className={`w-5 h-5 rounded-full justify-center items-center ${
                      step.isCompleted
                        ? "bg-success"
                        : step.isActive
                          ? "bg-primary border-2 border-[#FFA05C]"
                          : "bg-surface-elevated border-[1.5px] border-outline"
                    }`}
                    style={step.isActive ? SHADOW.glowOrange : undefined}
                  >
                    {step.isCompleted ? (
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    ) : (
                      <View className="w-1.5 h-1.5 rounded-full bg-on-surface-subtle" />
                    )}
                  </View>

                  {!isLast && (
                    <View
                      className={`w-0.5 flex-1 min-h-[36px] my-1 ${
                        step.isCompleted ? "bg-success" : "bg-outline"
                      }`}
                    />
                  )}
                </View>

                {/* Cột thông tin chi tiết */}
                <View className="flex-1 pb-4">
                  <Text
                    className={`text-[14px] font-hanken-bold mb-0.5 ${
                      step.isCompleted || step.isActive
                        ? "text-white"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {step.title}
                  </Text>
                  <Text className="text-[12px] font-hanken text-on-surface-variant mb-0.5">
                    {step.location}
                  </Text>
                  <Text className="text-[11px] font-geist text-on-surface-subtle">
                    {step.time}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Nút hành động mở tủ nếu đang sẵn sàng nhận hoặc quá hạn lưu tủ */}
        {canUnlock && (
          <View className="w-full">
            <GlowButton
              title="MỞ KHÓA TỦ BẰNG MÃ OTP"
              onPress={() =>
                router.push({
                  pathname: "/locker/pickup",
                  params: {
                    id: shipment.id,
                    otp: shipment.otpCode,
                    locker: shipment.lockerCode,
                  },
                })
              }
              variant="primary"
              size="lg"
              icon={<Ionicons name="key" size={20} color="#FFFFFF" />}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
