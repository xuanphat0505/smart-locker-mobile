import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchBar } from '@/components/molecules/SearchBar';
import { PackageListItem } from '@/components/molecules/PackageListItem';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, RADIUS, PackageStatus } from '@/constants/theme';

type FilterTab = 'all' | 'ready' | 'delivered';

interface ShipperOrderData {
  id: string;
  trackingNumber: string;
  residentPhone: string;
  station: string;
  slotNumber: string;
  status: PackageStatus;
  sentAt: string;
  pickedUpAt?: string;
}

const SHIPPER_ORDERS: ShipperOrderData[] = [
  {
    id: '1',
    trackingNumber: '#VN-99204',
    residentPhone: '0987 654 321',
    station: 'Sảnh A - Green Park',
    slotNumber: 'Ngăn 04 (Size M)',
    status: 'ready',
    sentAt: 'Hôm nay, 10:15',
  },
  {
    id: '2',
    trackingNumber: '#VN-88210',
    residentPhone: '0912 345 678',
    station: 'Sảnh A - Green Park',
    slotNumber: 'Ngăn 01 (Size S)',
    status: 'delivered',
    sentAt: 'Hôm nay, 08:30',
    pickedUpAt: 'Hôm nay, 09:15',
  },
  {
    id: '3',
    trackingNumber: '#VN-87592',
    residentPhone: '0933 888 999',
    station: 'Sảnh B - Green Park',
    slotNumber: 'Ngăn 03 (Size M)',
    status: 'delivered',
    sentAt: '27/08/2026 - 16:45',
    pickedUpAt: '27/08/2026 - 18:20',
  },
  {
    id: '4',
    trackingNumber: '#VN-23487',
    residentPhone: '0909 111 222',
    station: 'Sảnh A - Green Park',
    slotNumber: 'Ngăn 06 (Size L)',
    status: 'delivered',
    sentAt: '26/08/2026 - 11:20',
  },
];

// Màn hình quản lý toàn bộ các đơn hàng Shipper đã gửi vào tủ với typography tối ưu
export default function ShipperOrdersScreen() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Lọc danh sách đơn hàng theo trạng thái và tìm kiếm
  const filteredOrders = SHIPPER_ORDERS.filter((item) => {
    const matchTab = activeTab === 'all' ? true : item.status === activeTab;
    const matchSearch =
      item.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.residentPhone.includes(searchQuery);
    return matchTab && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <AppText variant="headline-lg" color={COLORS.onSurface} className="text-[24px] font-bold">
          Quản Lý Đơn Gửi 📦
        </AppText>
        <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] mt-0.5">
          Danh sách bưu phẩm bạn đã giao vào trạm tủ
        </AppText>

        <SearchBar
          placeholder="Tìm theo mã vận đơn, số điện thoại..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Thanh chuyển đổi bộ lọc */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setActiveTab('all')}
            style={[styles.filterChip, activeTab === 'all' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'all' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              TẤT CẢ ({SHIPPER_ORDERS.length})
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('ready')}
            style={[styles.filterChip, activeTab === 'ready' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'ready' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              ĐANG LƯU TỦ (1)
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('delivered')}
            style={[styles.filterChip, activeTab === 'delivered' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'delivered' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              CƯ DÂN ĐÃ LẤY (3)
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Danh sách đơn hàng dạng cuộn */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}>
        {filteredOrders.map((item) => (
          <PackageListItem
            key={item.id}
            trackingNumber={item.trackingNumber}
            route={`Cư dân: ${item.residentPhone} → ${item.station} (${item.slotNumber})`}
            status={item.status}
            date={item.sentAt}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
});
