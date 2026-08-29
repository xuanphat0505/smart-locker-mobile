import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { PageHeader } from '@/components/molecules';
import { COLORS } from '@/constants/theme';

// Dữ liệu mô phỏng trạm Sảnh A theo sơ đồ 11 ngăn thực tế cho Shipper
const STATION_A_SLOTS: LockerGridSlot[] = [
  { id: 'a-01', slotNumber: '01', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-02', slotNumber: '02', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'a-03', slotNumber: '03', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-04', slotNumber: '04', size: 'M', status: 'empty', colSpan: 2 },
  { id: 'a-05', slotNumber: '05', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-06', slotNumber: '06', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-07', slotNumber: '07', size: 'S', status: 'maintenance', colSpan: 1 },
  { id: 'a-08', slotNumber: '08', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'a-09', slotNumber: '09', size: 'L', status: 'empty', colSpan: 3 },
  { id: 'a-10', slotNumber: '10', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-11', slotNumber: '11', size: 'M', status: 'empty', colSpan: 2 },
];

// Dữ liệu mô phỏng trạm Sảnh B
const STATION_B_SLOTS: LockerGridSlot[] = [
  { id: 'b-01', slotNumber: '01', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'b-02', slotNumber: '02', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'b-03', slotNumber: '03', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'b-04', slotNumber: '04', size: 'M', status: 'occupied', colSpan: 2 },
  { id: 'b-05', slotNumber: '05', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'b-06', slotNumber: '06', size: 'L', status: 'empty', colSpan: 3 },
];

// Màn hình tra cứu mạng lưới các trạm tủ còn ngăn trống dành cho Shipper sử dụng Tailwind CSS
export default function ShipperStationsScreen() {
  const router = useRouter();

  // Xử lý khi chọn hoặc gán ngăn tủ để bắt đầu quy trình gửi hàng
  const handleAssignSlot = (slot: LockerGridSlot) => {
    router.push({
      pathname: '/deposit' as any,
      params: {
        stationName: 'Green Park Residence - Tower A',
        slotNumber: slot.slotNumber,
        slotSize: slot.size || 'M',
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Top Header cố định chuyên nghiệp */}
      <PageHeader
        showBack={false}
        title="Trạm Tủ Khả Dụng"
        subtitle="Chọn trạm hoặc ngăn tủ trống để tiến hành gửi bưu phẩm"
        icon={<Ionicons name="location" size={20} color={COLORS.primary} />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 100 }}>
        {/* Trạm Sảnh A — Ma trận 11 ngăn thực tế */}
        <LockerGrid
          stationName="Green Park Residence - Tower A"
          locationLabel="LOCATION • SẢNH A"
          slots={STATION_A_SLOTS}
          actionLabel="Gán Ngăn Này & Bắt Đầu Gửi Hàng"
          onActionPress={handleAssignSlot}
          onSelectSlot={handleAssignSlot}
        />

        {/* Trạm Sảnh B */}
        <View className="mt-4">
          <LockerGrid
            stationName="Green Park Residence - Tower B"
            locationLabel="LOCATION • SẢNH B"
            slots={STATION_B_SLOTS}
            actionLabel="Gán Ngăn Này & Bắt Đầu Gửi Hàng"
            onActionPress={handleAssignSlot}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
