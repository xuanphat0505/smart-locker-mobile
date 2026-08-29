import React from "react";
import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { MetricBadge } from "@/components/atoms";
import { SHADOW } from "@/constants/theme";

interface ShipperSummaryCardProps {
  totalDeliveries: number;
  pendingCount: number;
  completedCount: number;
  onScanNew: () => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ tổng quan năng suất giao hàng trong ngày dành cho Shipper trên Dashboard
export const ShipperSummaryCard: React.FC<ShipperSummaryCardProps> = ({
  totalDeliveries,
  pendingCount,
  completedCount,
  onScanNew,
  className = "",
  style,
}) => {
  const handleScan = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onScanNew();
  };

  return (
    <View
      className={`bg-surface rounded-xl p-4.5 border border-outline mb-5 ${className}`}
      style={[SHADOW.card, style]}
    >
      <View className="flex-row justify-between items-center">
        <View className="flex-1 mr-3">
          <Text className="text-[17px] font-hanken-bold text-white mb-1">
            Tiến độ giao hàng hôm nay
          </Text>
          <Text className="text-[13px] font-hanken text-on-surface-variant">
            {pendingCount} đơn chờ gửi • {completedCount} đơn hoàn tất
          </Text>
        </View>
        <MetricBadge count={totalDeliveries} size="lg" variant="primary" />
      </View>

      <View className="h-[1px] bg-outline-variant my-3.5" />

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleScan}
        className="flex-row items-center justify-center bg-surface-elevated rounded-lg py-3 border-[1.5px] border-primary"
      >
        <Ionicons
          name="scan-outline"
          size={20}
          color="#FFFFFF"
          className="mr-2"
        />
        <Text className="text-[13px] font-hanken-bold text-white tracking-[0.5px] ml-2">
          QUÉT MÃ BƯU PHẨM MỚI
        </Text>
      </TouchableOpacity>
    </View>
  );
};
