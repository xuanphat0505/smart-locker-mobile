import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/organisms/AppHeader';
import {
  SearchBar,
  SectionHeader,
  PackageCard,
  PackageListItem,
} from '@/components/molecules';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { ConfirmBottomSheet } from '@/components/organisms/ConfirmBottomSheet';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

// Dữ liệu mô phỏng trạng thái 11 ngăn của trạm tủ Sảnh A
const RESIDENT_LOCKER_SLOTS: LockerGridSlot[] = [
  { id: 'slot-01', slotNumber: '01', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'slot-02', slotNumber: '02', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'slot-03', slotNumber: '03', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'slot-04', slotNumber: '04', size: 'M', status: 'yours', colSpan: 2 },
  { id: 'slot-05', slotNumber: '05', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'slot-06', slotNumber: '06', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'slot-07', slotNumber: '07', size: 'S', status: 'maintenance', colSpan: 1 },
  { id: 'slot-08', slotNumber: '08', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'slot-09', slotNumber: '09', size: 'L', status: 'empty', colSpan: 3 },
  { id: 'slot-10', slotNumber: '10', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'slot-11', slotNumber: '11', size: 'M', status: 'empty', colSpan: 2 },
];

// Màn hình trang chủ phân hệ Cư Dân (Resident Home Dashboard)
export default function ResidentHomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);

  // Xử lý khi cư dân xác nhận mở ngăn tủ từ xa
  const handleConfirmUnlock = () => {
    setIsUnlockModalOpen(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {/* Header ứng dụng cư dân */}
        <AppHeader
          title="Smart Locker"
          greeting="Xin chào, Cư Dân Căn Hộ 12B 👋"
          unreadCount={1}
          userName="Nguyễn Văn A"
          onNotificationPress={() => {}}
          onAvatarPress={() => router.push("/(tabs)/profile" as any)}
        />

        {/* Thanh tìm kiếm bưu phẩm nhanh */}
        <SearchBar
          placeholder="Tìm mã vận đơn bưu phẩm..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onScanPress={() => router.push('/scan' as any)}
        />

        {/* Bưu phẩm đang chờ lấy (Mã OTP nổi bật) */}
        <SectionHeader
          title="Bưu phẩm đang chờ lấy"
          seeAllLabel="Xem tất cả"
          onSeeAll={() => router.push('/shipments' as any)}
        />

        <PackageCard
          trackingNumber="#VN-99204"
          status="ready"
          origin="Trạm Tủ Sảnh A (Green Park)"
          destination="Ngăn số 04 (Size M)"
          sentAt="Hôm nay, 10:15"
          otp="849201"
          actionLabel="Xem Chi Tiết & Mã OTP"
          onPress={() =>
            router.push({
              pathname: '/package-details' as any,
              params: {
                trackingNumber: '#VN-99204',
                lockerSlot: '04',
                stationName: 'Trạm Sảnh A (Green Park)',
                otp: '849201',
              },
            })
          }
          onActionPress={() =>
            router.push({
              pathname: '/package-details' as any,
              params: {
                trackingNumber: '#VN-99204',
                lockerSlot: '04',
                stationName: 'Trạm Sảnh A (Green Park)',
                otp: '849201',
              },
            })
          }
        />

        {/* Sơ đồ trực quan trạm tủ 2D Realtime */}
        <SectionHeader
          title="Trạm tủ Sảnh A (Green Park)"
          seeAllLabel="Xem vị trí"
          onSeeAll={() => router.push('/lockers' as any)}
        />

        <LockerGrid
          stationName="Green Park Residence - Tower A"
          locationLabel="LOCATION • SẢNH A"
          slots={RESIDENT_LOCKER_SLOTS}
          actionLabel="Mở Khóa Ngăn Này"
          onActionPress={(slot) => {
            if (slot.status === 'yours') {
              router.push({
                pathname: '/package-details' as any,
                params: {
                  trackingNumber: '#VN-99204',
                  lockerSlot: slot.slotNumber,
                  stationName: 'Green Park Residence - Tower A',
                  otp: '849201',
                },
              });
            }
          }}
          onSelectSlot={(slot) => {
            if (slot.status === 'yours') {
              setIsUnlockModalOpen(true);
            }
          }}
        />

        {/* Lịch sử bưu phẩm gần đây */}
        <SectionHeader
          title="Bưu phẩm đã nhận gần đây"
          seeAllLabel="Lịch sử"
          onSeeAll={() => router.push('/shipments' as any)}
        />

        <View className="bg-white rounded-xl px-4 border border-surface-container-high mb-4">
          <PackageListItem
            trackingNumber="#VN-88710"
            route="Sảnh A → Ngăn 02 (Size S)"
            status="delivered"
            date="27/08/2026"
          />
          <PackageListItem
            trackingNumber="#VN-77192"
            route="Sảnh B → Ngăn 05 (Size L)"
            status="delivered"
            date="24/08/2026"
          />
        </View>
      </ScrollView>

      {/* Modal Bottom Sheet xác nhận mở tủ từ xa */}
      <ConfirmBottomSheet
        visible={isUnlockModalOpen}
        title="Xác Nhận Mở Ngăn Số 04?"
        subtitle="Bạn đang đứng tại Trạm Tủ Sảnh A (Green Park). Nhấn xác nhận để kích hoạt chốt khóa Solenoid mở tự động."
        confirmLabel="Mở Chốt Khóa Ngay"
        cancelLabel="Hủy Bỏ"
        onConfirm={handleConfirmUnlock}
        onClose={() => setIsUnlockModalOpen(false)}
      />
    </SafeAreaView>
  );
}
