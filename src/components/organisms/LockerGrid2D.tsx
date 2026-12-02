import React, { useMemo } from "react";
import { View, Text, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LockerItem } from "@/store/useLockerStore";
import { LockerCell2D, LockerCellSpan } from "../molecules";
import { COLORS } from "@/constants/theme";

interface LockerGrid2DProps {
  lockers: LockerItem[];
  selectedCode?: string;
  onSelectLocker: (code: string) => void;
  // Quyết định ô trống nào được chọn; ô trống không thỏa sẽ bị làm mờ
  isSelectable?: (item: LockerItem) => boolean;
  locationName?: string;
  className?: string;
  style?: ViewStyle;
}

interface BentoCell {
  item: LockerItem;
  span: LockerCellSpan;
}

interface BentoRow {
  id: string;
  cells: BentoCell[];
}

// Phân loại và ghép cặp các ngăn tủ thành từng hàng Bento kín khít 100% chiều ngang
function packLockersIntoBentoRows(lockers: LockerItem[]): BentoRow[] {
  if (!lockers || lockers.length === 0) return [];

  // Tách riêng các nhóm ngăn tủ theo kích cỡ
  const largeBoxes: LockerItem[] = [];
  const mediumBoxes: LockerItem[] = [];
  const smallBoxes: LockerItem[] = [];

  for (const box of lockers) {
    if (box.size === "L") largeBoxes.push(box);
    else if (box.size === "M") mediumBoxes.push(box);
    else smallBoxes.push(box);
  }

  const rows: BentoRow[] = [];
  let rowIndex = 0;
  let alternate = false;

  // Ghép cặp zic-zac so le giữa ngăn Medium 65% và ngăn Small 31%
  while (mediumBoxes.length > 0 && smallBoxes.length > 0) {
    const m = mediumBoxes.shift()!;
    const s = smallBoxes.shift()!;
    rowIndex++;

    if (alternate) {
      rows.push({
        id: `row-${rowIndex}`,
        cells: [
          { item: m, span: 2 },
          { item: s, span: 1 },
        ],
      });
    } else {
      rows.push({
        id: `row-${rowIndex}`,
        cells: [
          { item: s, span: 1 },
          { item: m, span: 2 },
        ],
      });
    }
    alternate = !alternate;
  }

  // Gom các ngăn Small còn dư thành bộ ba đều nhau
  while (smallBoxes.length >= 3) {
    const s1 = smallBoxes.shift()!;
    const s2 = smallBoxes.shift()!;
    const s3 = smallBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [
        { item: s1, span: 1 },
        { item: s2, span: 1 },
        { item: s3, span: 1 },
      ],
    });
  }

  // Chia đôi hàng nếu còn dư 2 ngăn Small
  if (smallBoxes.length === 2) {
    const s1 = smallBoxes.shift()!;
    const s2 = smallBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [
        { item: s1, span: "half" },
        { item: s2, span: "half" },
      ],
    });
  } else if (smallBoxes.length === 1) {
    // Mở rộng full hàng nếu chỉ còn lẻ 1 ngăn Small
    const s = smallBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [{ item: s, span: 3 }],
    });
  }

  // Gom các ngăn Medium còn dư thành từng cặp cân đối 50%
  while (mediumBoxes.length >= 2) {
    const m1 = mediumBoxes.shift()!;
    const m2 = mediumBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [
        { item: m1, span: "half" },
        { item: m2, span: "half" },
      ],
    });
  }

  // Mở rộng full hàng nếu chỉ còn lẻ 1 ngăn Medium
  if (mediumBoxes.length === 1) {
    const m = mediumBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [{ item: m, span: 3 }],
    });
  }

  // Đặt các ngăn Large full chiều ngang ở đáy trạm tủ
  while (largeBoxes.length > 0) {
    const l = largeBoxes.shift()!;
    rowIndex++;
    rows.push({
      id: `row-${rowIndex}`,
      cells: [{ item: l, span: 3 }],
    });
  }

  return rows;
}

// Sơ đồ bàn cờ 2D tương tác trực quan toàn bộ các ngăn tủ trong trạm tủ thông minh
export const LockerGrid2D: React.FC<LockerGrid2DProps> = ({
  lockers,
  selectedCode,
  onSelectLocker,
  isSelectable,
  locationName = "Green Park Residence — Block A Station",
  className = "",
  style,
}) => {
  // Thống kê số lượng ngăn tủ theo trạng thái
  const emptyCount = lockers.filter((l) => l.status === "EMPTY").length;
  const occupiedCount = lockers.filter((l) => l.status === "OCCUPIED").length;
  const maintenanceCount = lockers.filter(
    (l) => l.status === "MAINTENANCE",
  ).length;

  // Tính toán đóng gói các hàng Bento lấp đầy 100% không gian
  const bentoRows = useMemo(
    () => packLockersIntoBentoRows(lockers),
    [lockers],
  );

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
            Available ({emptyCount})
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-on-surface-subtle mr-1.5" />
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            Occupied ({occupiedCount})
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-warning mr-1.5" />
          <Text className="text-[11px] font-hanken text-on-surface-variant">
            Maintenance ({maintenanceCount})
          </Text>
        </View>
      </View>

      {/* Lưới ma trận Bento bất đối xứng lấp đầy 100% khoảng trống */}
      <View className="w-full">
        {bentoRows.map((row) => (
          <View
            key={row.id}
            className="flex-row items-center justify-between w-full mb-2.5"
          >
            {row.cells.map((cell) => (
              <LockerCell2D
                key={cell.item.id || cell.item.code}
                item={{
                  ...cell.item,
                  status:
                    cell.item.code === selectedCode
                      ? "SELECTED"
                      : cell.item.status,
                }}
                span={cell.span}
                dimmed={
                  cell.item.status === "EMPTY" &&
                  cell.item.code !== selectedCode &&
                  isSelectable?.(cell.item) === false
                }
                onPress={onSelectLocker}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Tóm tắt ngăn tủ đang được chọn */}
      {selectedCode && (
        <View className="flex-row items-center bg-primary/15 rounded-md p-2.5 mt-1 border border-primary/30">
          <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
          <Text className="text-[13px] font-hanken text-on-surface ml-2">
            Selected box{" "}
            <Text className="font-hanken-bold text-primary">
              #{selectedCode}
            </Text>{" "}
            for this parcel
          </Text>
        </View>
      )}
    </View>
  );
};
