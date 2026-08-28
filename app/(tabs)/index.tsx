import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/organisms/AppHeader';
import { SearchBar } from '@/components/molecules/SearchBar';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { PackageCard } from '@/components/molecules/PackageCard';
import { PackageListItem } from '@/components/molecules/PackageListItem';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { ConfirmBottomSheet } from '@/components/organisms/ConfirmBottomSheet';
import { OtpDisplay } from '@/components/atoms/OtpDisplay';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, RADIUS, SHADOW } from '@/constants/theme';

// Dữ liệu mô phỏng trạng thái 8 ngăn của trạm tủ Sảnh A
const RESIDENT_LOCKER_SLOTS: LockerGridSlot[] = [
  { id: 'slot-1', slotNumber: '01', size: 'S', status: 'empty' },
  { id: 'slot-2', slotNumber: '02', size: 'S', status: 'occupied' },
  { id: 'slot-3', slotNumber: '03', size: 'M', status: 'empty' },
  { id: 'slot-4', slotNumber: '04', size: 'M', status: 'yours' },
  { id: 'slot-5', slotNumber: '05', size: 'M', status: 'empty' },
  { id: 'slot-6', slotNumber: '06', size: 'L', status: 'occupied' },
  { id: 'slot-7', slotNumber: '07', size: 'L', status: 'maintenance' },
  { id: 'slot-8', slotNumber: '08', size: 'S', status: 'empty' },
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
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header ứng dụng cư dân */}
        <AppHeader
          title="Smart Locker"
          greeting="Xin chào, Cư Dân Căn Hộ 12B 👋"
          unreadCount={1}
          userName="Nguyễn Văn A"
          onNotificationPress={() => {}}
          onAvatarPress={() => router.push('/profile' as any)}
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
          actionLabel="🔓 Bấm Mở Tủ Từ Xa"
          onActionPress={() => setIsUnlockModalOpen(true)}
        />

        {/* Khu vực mã OTP to rõ phục vụ mở tủ tại trạm */}
        <View style={[styles.otpCard, SHADOW.level1]}>
          <AppText variant="label-sm" color={COLORS.outline} uppercase className="text-[10px] tracking-wider font-semibold text-center">
            MÃ OTP MỞ KHÓA TỦ CỦA BẠN
          </AppText>
          <OtpDisplay otp="849201" />
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px] text-center leading-[18px] max-w-[280px]">
            Nhập mã này trên màn hình trạm tủ hoặc nhấn nút mở tủ từ xa khi đứng gần
          </AppText>
        </View>

        {/* Sơ đồ trực quan trạm tủ 2D Realtime */}
        <SectionHeader
          title="Trạm tủ Sảnh A (Green Park)"
          seeAllLabel="Xem vị trí"
          onSeeAll={() => router.push('/lockers' as any)}
        />

        <LockerGrid
          stationName="Trạm Tủ Sảnh A - Green Park"
          slots={RESIDENT_LOCKER_SLOTS}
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

        <View style={styles.listContainer}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  otpCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainerHigh,
  },
  listContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainerHigh,
    marginBottom: 16,
  },
});
