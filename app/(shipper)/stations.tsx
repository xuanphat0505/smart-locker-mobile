import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { PageHeader } from '@/components/molecules';
import { COLORS } from '@/constants/theme';

const STATION_A_SLOTS: LockerGridSlot[] = [
  { id: 'a-1', slotNumber: 'A01', size: 'S', status: 'empty' },
  { id: 'a-2', slotNumber: 'A02', size: 'S', status: 'empty' },
  { id: 'a-3', slotNumber: 'A03', size: 'M', status: 'empty' },
  { id: 'a-4', slotNumber: 'A04', size: 'M', status: 'occupied' },
  { id: 'a-5', slotNumber: 'A05', size: 'M', status: 'empty' },
  { id: 'a-6', slotNumber: 'A06', size: 'L', status: 'occupied' },
  { id: 'a-7', slotNumber: 'A07', size: 'L', status: 'empty' },
  { id: 'a-8', slotNumber: 'A08', size: 'S', status: 'occupied' },
];

const STATION_B_SLOTS: LockerGridSlot[] = [
  { id: 'b-1', slotNumber: 'B01', size: 'S', status: 'empty' },
  { id: 'b-2', slotNumber: 'B02', size: 'S', status: 'occupied' },
  { id: 'b-3', slotNumber: 'B03', size: 'M', status: 'empty' },
  { id: 'b-4', slotNumber: 'B04', size: 'M', status: 'occupied' },
  { id: 'b-5', slotNumber: 'B05', size: 'L', status: 'empty' },
  { id: 'b-6', slotNumber: 'B06', size: 'L', status: 'occupied' },
];

// Màn hình tra cứu mạng lưới các trạm tủ còn ngăn trống dành cho Shipper sử dụng Tailwind CSS
export default function ShipperStationsScreen() {
  const router = useRouter();

  // Xử lý khi chọn một ngăn tủ trống để bắt đầu quy trình gửi hàng
  const handleSelectSlot = () => {
    router.push('/deposit' as any);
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
        {/* Trạm Sảnh A */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh A - Chung Cư Green Park"
          slots={STATION_A_SLOTS}
          onSelectSlot={handleSelectSlot}
        />

        {/* Trạm Sảnh B */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh B - Chung Cư Green Park"
          slots={STATION_B_SLOTS}
          onSelectSlot={handleSelectSlot}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
