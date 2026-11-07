import React from "react";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "@/constants/theme";

interface LoadMoreFooterProps {
  visible: boolean;
}

// Chân danh sách hiển thị vòng quay khi đang tải thêm trang kế tiếp
export const LoadMoreFooter: React.FC<LoadMoreFooterProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <View className="py-4 items-center">
      <ActivityIndicator size="small" color={COLORS.primary} />
    </View>
  );
};
