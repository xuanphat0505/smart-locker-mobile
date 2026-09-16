import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LockerItem } from "@/store/useLockerStore";
import { LockerCell2D } from "../molecules";
import { COLORS } from "@/constants/theme";

interface LockerGrid2DProps {
  lockers: LockerItem[];
  selectedCode?: string;
  onSelectLocker: (code: string) => void;
  locationName?: string;
  className?: string;
  style?: ViewStyle;
}

// Sơ đồ bàn cờ 2D tương tác trực quan toàn bộ các ngăn tủ trong trạm tủ thông minh
export const LockerGrid2D: React.FC<LockerGrid2DProps> = ({
  lockers,
  selectedCode,
  onSelectLocker,
  locationName = "Chung cư Green Park — Trạm Tủ Tòa A",
  className = "",
  style,
}) => {
  // Thống kê số lượng ngăn tủ theo trạng thái
  const emptyCount = lockers.filter((l) => l.status === "EMPTY").length;
  const occupiedCount = lockers.filter((l) => l.status === "OCCUPIED").length;
  const maintenanceCount = lockers.filter(
    (l) => l.status === "MAINTENANCE",
  ).length;

  return (
    <View
      className={`bg-surface rounded-xl p-4 border border-outline mb-4 ${className}`}
      style={style}
    >
      {/* Tiêu đề vị trí trạm tủ */}
      <View className="flex-row items-center mb-3">
        <Ionicons
          name="business"
          size={18}
          color={COLORS.primary}
          className="mr-2"
        />
        <Text className="text-[15px] font-hanken-bold text-on-surface ml-2">
          {locationName}
        </Text>
      </View>

      {/* Dải chú thích phân loại trạng thái ngăn tủ */}
      <View className="flex-row items-center justify-between bg-surface-elevated rounded-md px-3 py-2 mb-4">
        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-success mr-1.5" />
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            Trống ({emptyCount})
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-on-surface-subtle mr-1.5" />
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            Có hàng ({occupiedCount})
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-warning mr-1.5" />
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            Bảo trì ({maintenanceCount})
          </Text>
        </View>
      </View>

      {/* Lưới hiển thị các ô tủ 2D bất đối xứng */}
      <View className="flex-row flex-wrap justify-between">
        {lockers.map((locker) => (
          <LockerCell2D
            key={locker.id}
            item={{
              ...locker,
              status: locker.code === selectedCode ? "SELECTED" : locker.status,
            }}
            onPress={onSelectLocker}
          />
        ))}
      </View>

      {/* Tóm tắt ngăn tủ đang được chọn */}
      {selectedCode && (
        <View className="flex-row items-center bg-primary/15 rounded-md p-2.5 mt-1 border border-primary/30">
          <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
          <Text className="text-[13px] font-hanken text-on-surface ml-2">
            Đã chọn ngăn{" "}
            <Text className="font-hanken-bold text-primary">
              #{selectedCode}
            </Text>{" "}
            cho bưu phẩm này
          </Text>
        </View>
      )}
    </View>
  );
};
