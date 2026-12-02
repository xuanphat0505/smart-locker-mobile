import React from "react";
import { TouchableOpacity, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { LockerItem } from "@/store/useLockerStore";
import { COLORS, SHADOW } from "@/constants/theme";

export type LockerCellSpan = 1 | 2 | 3 | "half";

interface LockerCell2DProps {
  item: LockerItem;
  onPress: (code: string) => void;
  span?: LockerCellSpan;
  // Làm mờ ô trống chưa phù hợp để ưu tiên ngăn đúng cỡ, vẫn cho chạm để nhận thông báo lý do
  dimmed?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Ô ngăn tủ 2D bất đối xứng thích ứng theo span (1/3, 2/3, 1/2, full hàng) trong ma trận Bento
export const LockerCell2D: React.FC<LockerCell2DProps> = ({
  item,
  onPress,
  span = 1,
  dimmed = false,
  className = "",
  style,
}) => {
  const isSelected = item.status === "SELECTED";
  const isOccupied = item.status === "OCCUPIED";
  const isMaintenance = item.status === "MAINTENANCE";
  const isEmpty = item.status === "EMPTY";

  // Xử lý khi người dùng chạm chọn ngăn tủ trống
  const handlePress = () => {
    if (isOccupied || isMaintenance) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Medium);
    onPress(item.code);
  };

  // Kiểu dáng nền và đường viền theo trạng thái ô tủ
  const cellStateClasses = isSelected
    ? "bg-slate-100 border-2 border-primary"
    : isOccupied
      ? "bg-slate-100/90 border border-slate-200/80 opacity-70"
      : isMaintenance
        ? "bg-warning/10 border-[1.5px] border-dashed border-warning"
        : `bg-surface-elevated border-[1.5px] border-outline ${dimmed ? "opacity-40" : ""}`;

  // Nhãn trạng thái tiếng Anh đồng nhất chuẩn Citibox
  const statusLabel = isSelected
    ? "Selected"
    : isOccupied
      ? "Occupied"
      : isMaintenance
        ? "Maintenance"
        : "Available";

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
    ? COLORS.primary
    : isOccupied
      ? COLORS.onSurfaceSubtle
      : isMaintenance
        ? COLORS.warning
        : COLORS.success;

  // Render dạng banner ngang full chiều rộng cho ngăn Large (span 3)
  if (span === 3) {
    return (
      <TouchableOpacity
        activeOpacity={isEmpty || isSelected ? 0.75 : 1}
        onPress={handlePress}
        className={`w-full min-h-[64px] rounded-xl px-4 py-2.5 justify-between flex-row items-center overflow-hidden ${cellStateClasses} ${className}`}
        style={[isSelected && SHADOW.tactile, style]}
      >
        <View className="flex-row items-center gap-3">
          <View
            className={`px-2 py-0.5 rounded ${
              isSelected
                ? "bg-slate-200"
                : isOccupied
                  ? "bg-slate-200/70"
                  : isMaintenance
                    ? "bg-warning/20"
                    : "bg-surface-highlight"
            }`}
          >
            <Text
              className={`text-[10px] font-geist-bold ${
                isSelected
                  ? "text-primary"
                  : isOccupied
                    ? "text-slate-400"
                    : isMaintenance
                      ? "text-warning"
                      : "text-on-surface-variant"
              }`}
            >
              {item.size}
            </Text>
          </View>

          <Text
            className={`text-[20px] font-hanken-extrabold tracking-tight ${
              isSelected
                ? "text-primary"
                : isOccupied
                  ? "text-slate-400"
                  : isMaintenance
                    ? "text-warning"
                    : "text-on-surface"
            }`}
          >
            {item.code}
          </Text>

          <Text
            className={`text-[11px] font-hanken-bold ${
              isSelected
                ? "text-primary"
                : isOccupied
                  ? "text-slate-400"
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

  // Xác định chiều rộng tương ứng theo span
  const widthClass =
    span === 2
      ? "w-[65.5%]"
      : span === "half"
        ? "w-[48.5%]"
        : "w-[31.5%]";

  return (
    <TouchableOpacity
      activeOpacity={isEmpty || isSelected ? 0.75 : 1}
      onPress={handlePress}
      className={`${widthClass} h-[90px] rounded-xl p-2.5 justify-between overflow-hidden ${cellStateClasses} ${className}`}
      style={[isSelected && SHADOW.tactile, style]}
    >
      {/* Hàng trên: Huy hiệu kích cỡ và icon trạng thái */}
      <View className="flex-row justify-between items-center">
        <View
          className={`px-1.5 py-0.5 rounded ${
            isSelected
              ? "bg-slate-200"
              : isOccupied
                ? "bg-slate-200/70"
                : isMaintenance
                  ? "bg-warning/20"
                  : "bg-surface-highlight"
          }`}
        >
          <Text
            className={`text-[10px] font-geist-bold ${
              isSelected
                ? "text-primary"
                : isOccupied
                  ? "text-slate-400"
                  : isMaintenance
                    ? "text-warning"
                    : "text-on-surface-variant"
            }`}
          >
            {item.size}
          </Text>
        </View>

        <Ionicons
          name={statusIconName}
          size={14}
          color={statusIconColor}
        />
      </View>

      {/* Chính giữa: Số hiệu ngăn tủ to rõ nét */}
      <Text
        className={`text-[21px] font-hanken-extrabold text-center tracking-tight ${
          isSelected
            ? "text-primary"
            : isOccupied
              ? "text-slate-400"
              : isMaintenance
                ? "text-warning"
                : "text-on-surface"
        }`}
      >
        {item.code}
      </Text>

      {/* Dưới cùng: Nhãn trạng thái */}
      <Text
        numberOfLines={1}
        className={`text-[10px] font-hanken-bold text-center ${
          isSelected
            ? "text-primary"
            : isOccupied
              ? "text-slate-400"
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
