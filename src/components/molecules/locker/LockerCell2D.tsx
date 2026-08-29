import React from "react";
import { TouchableOpacity, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LockerItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

interface LockerCell2DProps {
  item: LockerItem;
  onPress: (code: string) => void;
  className?: string;
  style?: ViewStyle;
}

// Ô ngăn tủ 2D trực quan bất đối xứng hỗ trợ 3 kích cỡ S, M, L với trạng thái đồng bộ
export const LockerCell2D: React.FC<LockerCell2DProps> = ({
  item,
  onPress,
  className = "",
  style,
}) => {
  const isSelected = item.status === "SELECTED";
  const isOccupied = item.status === "OCCUPIED";
  const isMaintenance = item.status === "MAINTENANCE";
  const isEmpty = item.status === "EMPTY";

  const isSizeS = item.size === "S";
  const isSizeM = item.size === "M";
  const isSizeL = item.size === "L";

  // Xử lý khi người dùng chạm chọn ngăn tủ trống
  const handlePress = () => {
    if (isOccupied || isMaintenance) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onPress(item.code);
  };

  // Kiểu dáng nền và đường viền theo trạng thái ô tủ
  const cellStateClasses = isSelected
    ? "bg-primary border-2 border-[#FFA05C]"
    : isOccupied
      ? "bg-[#111317] border border-[#1E222B] opacity-65"
      : isMaintenance
        ? "bg-warning/10 border-[1.5px] border-dashed border-warning"
        : "bg-surface-elevated border-[1.5px] border-outline";

  // Nhãn trạng thái đồng nhất cho mọi kích cỡ
  const statusLabel = isSelected
    ? "Đang chọn"
    : isOccupied
      ? "Đang dùng"
      : isMaintenance
        ? "Bảo trì"
        : "Còn trống";

  // Icon trạng thái đồng nhất cho mọi kích cỡ
  const statusIconName = isSelected
    ? "checkmark-circle"
    : isOccupied
      ? "lock-closed"
      : isMaintenance
        ? "construct-outline"
        : "cube-outline";

  // Màu sắc icon trạng thái
  const statusIconColor = isSelected
    ? "#FFFFFF"
    : isOccupied
      ? COLORS.onSurfaceSubtle
      : isMaintenance
        ? COLORS.warning
        : COLORS.success;

  // Render bố cục cho ngăn cỡ L (Full width - Tối giản và đồng bộ)
  if (isSizeL) {
    return (
      <TouchableOpacity
        activeOpacity={isEmpty || isSelected ? 0.75 : 1}
        onPress={handlePress}
        className={`w-full min-h-[68px] rounded-lg px-4 py-3 justify-between mb-3 flex-row items-center ${cellStateClasses} ${className}`}
        style={[isSelected && SHADOW.glowOrange, style]}
      >
        <View className="flex-row items-center">
          <View
            className={`px-2 py-0.5 rounded-sm mr-3 ${
              isSelected
                ? "bg-white/25"
                : isOccupied
                  ? "bg-[#1C1F26]"
                  : "bg-surface-highlight"
            }`}
          >
            <Text
              className={`text-[10px] font-geist-semibold ${
                isSelected ? "text-white" : "text-on-surface-variant"
              }`}
            >
              {item.size}
            </Text>
          </View>

          <Text
            className={`text-[22px] font-hanken-extrabold mr-3 ${
              isSelected
                ? "text-white"
                : isOccupied
                  ? "text-on-surface-subtle"
                  : isMaintenance
                    ? "text-warning"
                    : "text-white"
            }`}
          >
            {item.code}
          </Text>

          <Text
            className={`text-[12px] font-hanken-bold ${
              isSelected
                ? "text-white"
                : isOccupied
                  ? "text-on-surface-subtle"
                  : isMaintenance
                    ? "text-warning"
                    : "text-success"
            }`}
          >
            {statusLabel}
          </Text>
        </View>

        <Ionicons
          name={statusIconName}
          size={18}
          color={statusIconColor}
        />
      </TouchableOpacity>
    );
  }

  // Render bố cục cho ngăn cỡ M (2 cột - Gọn gàng, đồng bộ)
  if (isSizeM) {
    return (
      <TouchableOpacity
        activeOpacity={isEmpty || isSelected ? 0.75 : 1}
        onPress={handlePress}
        className={`w-[65.5%] min-h-[96px] rounded-lg p-3 justify-between mb-3 ${cellStateClasses} ${className}`}
        style={[isSelected && SHADOW.glowOrange, style]}
      >
        <View className="flex-row justify-between items-center">
          <View
            className={`px-2 py-0.5 rounded-sm ${
              isSelected
                ? "bg-white/25"
                : isOccupied
                  ? "bg-[#1C1F26]"
                  : "bg-surface-highlight"
            }`}
          >
            <Text
              className={`text-[10px] font-geist-semibold ${
                isSelected ? "text-white" : "text-on-surface-variant"
              }`}
            >
              Cỡ {item.size}
            </Text>
          </View>

          <Ionicons
            name={statusIconName}
            size={16}
            color={statusIconColor}
          />
        </View>

        <View className="items-center my-0.5">
          <Text
            className={`text-[24px] font-hanken-extrabold ${
              isSelected
                ? "text-white"
                : isOccupied
                  ? "text-on-surface-subtle"
                  : isMaintenance
                    ? "text-warning"
                    : "text-white"
            }`}
          >
            {item.code}
          </Text>
          <Text
            className={`text-[11px] font-hanken-bold mt-0.5 ${
              isSelected
                ? "text-white"
                : isOccupied
                  ? "text-on-surface-subtle"
                  : isMaintenance
                    ? "text-warning"
                    : "text-success"
            }`}
          >
            {statusLabel}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  // Render bố cục cho ngăn cỡ S (1 cột - Vuông tiêu chuẩn)
  return (
    <TouchableOpacity
      activeOpacity={isEmpty || isSelected ? 0.75 : 1}
      onPress={handlePress}
      className={`w-[31.5%] min-h-[96px] rounded-lg p-2.5 justify-between mb-3 ${cellStateClasses} ${className}`}
      style={[isSelected && SHADOW.glowOrange, style]}
    >
      <View className="flex-row justify-between items-center">
        <View
          className={`px-1.5 py-0.5 rounded-sm ${
            isSelected
              ? "bg-white/25"
              : isOccupied
                ? "bg-[#1C1F26]"
                : "bg-surface-highlight"
          }`}
        >
          <Text
            className={`text-[10px] font-geist-semibold ${
              isSelected ? "text-white" : "text-on-surface-variant"
            }`}
          >
            {item.size}
          </Text>
        </View>
        <Ionicons
          name={statusIconName}
          size={15}
          color={statusIconColor}
        />
      </View>

      <Text
        className={`text-[22px] font-hanken-extrabold text-center my-0.5 ${
          isSelected
            ? "text-white"
            : isOccupied
              ? "text-on-surface-subtle"
              : isMaintenance
                ? "text-warning"
                : "text-white"
        }`}
      >
        {item.code}
      </Text>

      <Text
        className={`text-[10px] font-hanken-bold text-center ${
          isSelected
            ? "text-white"
            : isOccupied
              ? "text-on-surface-subtle"
              : isMaintenance
                ? "text-warning"
                : "text-success"
        }`}
      >
        {statusLabel}
      </Text>
    </TouchableOpacity>
  );
};
