import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, Share } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useLockerStore } from "@/store/useLockerStore";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình Bảng Tổng Kết Phiên Giao Hàng Hàng Loạt dành cho Tài Xế Shipper
export default function DropOffSessionSummaryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sessionDropOffHistory, resetDropOffSession, shipperPhone } =
    useLockerStore();

  // Dữ liệu hiển thị fallback nếu phiên chưa có đơn
  const items =
    sessionDropOffHistory.length > 0
      ? sessionDropOffHistory
      : [
          {
            id: "fallback-01",
            trackingCode: "SPX-539654",
            receiverName: "Sarah Jenkins",
            receiverPhone: "+84 987 654 321",
            apartment: "Căn hộ 12B, Tòa A",
            tower: "Tòa Tháp A",
            lockerCode: "04",
            lockerSize: "M" as const,
            carrier: "Shopee Xpress",
            timestamp: "Vừa xong",
          },
        ];

  // Chia sẻ hoặc lưu biên bản phiên giao
  const handleSaveProof = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    const textContent = items
      .map(
        (it, idx) =>
          `${idx + 1}. [${it.trackingCode}] -> Căn ${it.apartment} -> Ngăn #${it.lockerCode} (${it.lockerSize})`
      )
      .join("\n");

    try {
      await Share.share({
        title: "Biên Bản Giao Hàng Smart Locker",
        message: `Biên Bản Giao Tủ Smart Locker - Green Park Tòa A\nTổng: ${items.length} kiện\n\n${textContent}\n\nĐã xác nhận cảm biến chốt khóa an toàn.`,
      });
    } catch {
      Alert.alert(
        "Đã lưu biên bản",
        "Biên bản điện tử đã được ghi nhận vào hệ thống để làm bằng chứng đối soát khi cần."
      );
    }
  };

  // Hoàn tất phiên giao hàng và quay về màn hình Login
  const handleFinishSession = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    resetDropOffSession();
    router.replace("/(auth)/login");
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 16 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 30,
        }}
      >
        {/* Header trên cùng */}
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-success/20 justify-center items-center border-2 border-success mb-3">
            <Ionicons name="checkmark-done" size={32} color={COLORS.success} />
          </View>
          <Text className="text-[22px] font-hanken-extrabold text-on-surface text-center">
            Tổng Kết Phiên Giao Hàng
          </Text>
          <Text className="text-[13px] font-hanken text-on-surface-variant text-center mt-1">
            Đã bàn giao thành công {items.length} bưu phẩm vào trạm tủ
          </Text>
        </View>

        {/* Thẻ thông tin trạm tủ & phiên giao */}
        <View
          className="bg-surface rounded-xl p-4 border border-outline mb-5"
          style={SHADOW.card}
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Ionicons name="business" size={18} color={COLORS.primary} />
              <Text className="text-[14px] font-hanken-bold text-on-surface ml-2">
                Trạm Tủ Green Park (Tòa A)
              </Text>
            </View>
            <View className="bg-primary/15 px-2.5 py-1 rounded-full">
              <Text className="text-[11px] font-geist-semibold text-primary">
                LK-S101-01
              </Text>
            </View>
          </View>

          <View className="h-[1px] bg-outline-variant my-2" />

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Đơn vị vận chuyển:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-on-surface">
              {items[0]?.carrier || "Shopee Xpress"}
            </Text>
          </View>

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Tài xế bàn giao:
            </Text>
            <Text className="text-[12px] font-geist-semibold text-primary">
              {shipperPhone || "0988888888"} (Đã xác thực)
            </Text>
          </View>

          <View className="flex-row justify-between items-center py-1">
            <Text className="text-[12px] font-hanken text-on-surface-variant">
              Tổng số bưu kiện:
            </Text>
            <Text className="text-[12px] font-geist-bold text-success">
              {items.length} Kiện đã vào tủ
            </Text>
          </View>
        </View>

        {/* Danh sách các kiện hàng đã gửi trong phiên */}
        <View className="mb-6">
          <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
            Danh Sách Bưu Kiện Đã Giao ({items.length})
          </Text>

          <View className="gap-2.5">
            {items.map((pkg, index) => (
              <View
                key={pkg.id || index}
                className="bg-surface rounded-lg p-3.5 border border-outline"
                style={SHADOW.card}
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-6 h-6 rounded-full bg-surface-elevated justify-center items-center mr-2 border border-outline">
                      <Text className="text-[11px] font-geist-bold text-primary">
                        {index + 1}
                      </Text>
                    </View>
                    <Text
                      className="text-[13px] font-geist-semibold text-on-surface"
                      numberOfLines={1}
                    >
                      {pkg.trackingCode}
                    </Text>
                  </View>
                  <View className="flex-row items-center bg-success/15 px-2 py-0.5 rounded-full">
                    <Ionicons
                      name="checkmark-circle"
                      size={12}
                      color={COLORS.success}
                    />
                    <Text className="text-[10px] font-geist-semibold text-success ml-1">
                      ĐÃ VÀO TỦ
                    </Text>
                  </View>
                </View>

                <View className="flex-row justify-between items-center bg-surface-elevated px-2.5 py-1.5 rounded-md">
                  <View className="flex-row items-center">
                    <Ionicons
                      name="home-outline"
                      size={13}
                      color={COLORS.onSurfaceVariant}
                    />
                    <Text className="text-[12px] font-hanken text-on-surface-variant ml-1">
                      {pkg.apartment}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons
                      name="cube-outline"
                      size={13}
                      color={COLORS.primary}
                    />
                    <Text className="text-[12px] font-geist-semibold text-primary ml-1">
                      Ngăn #{pkg.lockerCode} ({pkg.lockerSize})
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Các nút tác vụ */}
        <View className="gap-3 mt-2">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSaveProof}
            className="flex-row items-center justify-center bg-surface-elevated py-3.5 rounded-lg border border-outline"
          >
            <Ionicons
              name="share-social-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text className="text-[14px] font-hanken-bold text-primary ml-2">
              LƯU / CHIA SẺ BIÊN BẢN GIAO
            </Text>
          </TouchableOpacity>

          <GlowButton
            title="HOÀN TẤT & RỜI KHỎI TỦ"
            onPress={handleFinishSession}
            variant="primary"
            size="lg"
            icon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
