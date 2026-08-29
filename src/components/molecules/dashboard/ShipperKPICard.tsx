import React from "react";
import { View, Text, TouchableOpacity, ViewStyle, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { MetricBadge } from "@/components/atoms";
import { SHADOW } from "@/constants/theme";

interface ShipperKPICardProps {
  className?: string;
  style?: ViewStyle;
}

// Thẻ tổng kết hiệu suất, năng suất và đánh giá ca làm việc của Shipper trên Dashboard
export const ShipperKPICard: React.FC<ShipperKPICardProps> = ({
  className = "",
  style,
}) => {
  const handleReportIssue = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    Alert.alert(
      "Báo Cáo Sự Cố Tủ",
      "Bạn muốn báo cáo sự cố gì tại Trạm Tủ Tòa A?",
      [
        {
          text: "Ngăn Kẹt Cửa",
          onPress: () =>
            Alert.alert(
              "Đã gửi",
              "Hệ thống đã chuyển ngăn tủ sang chế độ BẢO TRÌ.",
            ),
        },
        {
          text: "Cảm Biến Không Nhận",
          onPress: () =>
            Alert.alert("Đã gửi", "Đội kỹ thuật IoT đã nhận thông báo."),
        },
        { text: "Hủy", style: "cancel" },
      ],
    );
  };

  return (
    <View
      className={`bg-surface rounded-xl p-4 border border-outline mb-5 ${className}`}
      style={[SHADOW.card, style]}
    >
      {/* Tiêu đề ca làm việc */}
      <View className="flex-row justify-between items-center">
        <View className="flex-1 mr-3">
          <Text className="text-[16px] font-hanken-bold text-white mb-0.5">
            Năng Suất Ca Phát Hiện Tại
          </Text>
          <Text className="text-[12px] font-hanken text-on-surface-variant">
            Ca Sáng • 08:00 — 12:00 (GHTK Hub 01)
          </Text>
        </View>
        <MetricBadge count="94%" size="md" variant="primary" />
      </View>

      <View className="h-[1px] bg-outline-variant my-3.5" />

      {/* Lưới các chỉ số KPI */}
      <View className="flex-row justify-between mb-3.5">
        <View className="flex-1 items-center bg-surface-elevated rounded-md py-2.5 px-1 mx-[3px] border border-outline">
          <Text className="text-[10px] font-hanken text-on-surface-subtle mb-1 text-center">
            Đã Giao Vào Tủ
          </Text>
          <Text className="text-[15px] font-hanken-extrabold text-white">
            12 / 16
          </Text>
          <Text className="text-[10px] font-geist text-success mt-0.5">
            Còn 4 kiện
          </Text>
        </View>

        <View className="flex-1 items-center bg-surface-elevated rounded-md py-2.5 px-1 mx-[3px] border border-outline">
          <Text className="text-[10px] font-hanken text-on-surface-subtle mb-1 text-center">
            Tốc Độ Gán Tủ
          </Text>
          <Text className="text-[15px] font-hanken-extrabold text-white">
            2.1 phút
          </Text>
          <Text className="text-[10px] font-geist text-success mt-0.5">
            Rất nhanh
          </Text>
        </View>

        <View className="flex-1 items-center bg-surface-elevated rounded-md py-2.5 px-1 mx-[3px] border border-outline">
          <Text className="text-[10px] font-hanken text-on-surface-subtle mb-1 text-center">
            Đánh Giá
          </Text>
          <View className="flex-row items-center">
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text className="text-[15px] font-hanken-extrabold text-white ml-0.5">
              4.9
            </Text>
          </View>
          <Text className="text-[10px] font-geist text-success mt-0.5">
            128 lượt
          </Text>
        </View>
      </View>

      {/* Nút báo cáo sự cố trạm tủ */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleReportIssue}
        className="flex-row items-center justify-center bg-warning/10 rounded-lg py-2.5 border border-warning/30"
      >
        <Ionicons
          name="warning-outline"
          size={16}
          color="#F59E0B"
          className="mr-1.5"
        />
        <Text className="text-[12px] font-hanken-bold text-warning ml-1.5">
          Báo Cáo Sự Cố Ngăn Tủ / Kẹt Khóa
        </Text>
      </TouchableOpacity>
    </View>
  );
};
