import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchBar } from '@/components/molecules/SearchBar';
import { PackageCard } from '@/components/molecules/PackageCard';
import { PackageListItem } from '@/components/molecules/PackageListItem';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, RADIUS, PackageStatus } from '@/constants/theme';

type FilterTab = 'all' | 'ready' | 'in-transit' | 'delivered';

interface PackageItemData {
  id: string;
  trackingNumber: string;
  route: string;
  origin: string;
  destination: string;
  status: PackageStatus;
  sentAt: string;
  otp?: string;
}

const SAMPLE_PACKAGES: PackageItemData[] = [
  {
    id: '1',
    trackingNumber: '#VN-99204',
    route: 'Trạm Sảnh A → Ngăn 04 (Size M)',
    origin: 'Trạm Tủ Sảnh A (Green Park)',
    destination: 'Ngăn số 04 (Size M)',
    status: 'ready',
    sentAt: 'Hôm nay, 10:15',
    otp: '849201',
  },
  {
    id: '2',
    trackingNumber: '#VN-87592',
    route: 'Trạm Sảnh B → Ngăn 01 (Size M)',
    origin: 'Kho trung chuyển Q1',
    destination: 'Trạm Sảnh B (Green Park)',
    status: 'in-transit',
    sentAt: 'Hôm nay, 08:30',
  },
  {
    id: '3',
    trackingNumber: '#VN-88710',
    route: 'Trạm Sảnh A → Ngăn 02 (Size S)',
    origin: 'Trạm Tủ Sảnh A (Green Park)',
    destination: 'Ngăn số 02 (Size S)',
    status: 'delivered',
    sentAt: '27/08/2026 - 18:30',
  },
  {
    id: '4',
    trackingNumber: '#VN-23487',
    route: 'Trạm Sảnh A → Ngăn 06 (Size L)',
    origin: 'Trạm Tủ Sảnh A (Green Park)',
    destination: 'Ngăn số 06 (Size L)',
    status: 'delivered',
    sentAt: '24/08/2026 - 14:10',
  },
];

// Màn hình quản lý và tra cứu toàn bộ danh sách bưu phẩm
export default function ShipmentsScreen() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Lọc bưu phẩm theo tab trạng thái và từ khóa tìm kiếm
  const filteredPackages = SAMPLE_PACKAGES.filter((item) => {
    const matchTab =
      activeTab === 'all' ? true : item.status === activeTab;
    const matchSearch =
      item.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.route.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <AppText variant="headline-lg" color={COLORS.onSurface}>
          Danh Sách Bưu Phẩm 📦
        </AppText>
        <AppText variant="body-md" color={COLORS.onSurfaceVariant}>
          Theo dõi hành trình và lịch sử nhận hàng
        </AppText>

        <SearchBar
          placeholder="Tìm theo mã vận đơn #VN..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Thanh chuyển đổi bộ lọc */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity
            onPress={() => setActiveTab('all')}
            style={[styles.filterChip, activeTab === 'all' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'all' ? COLORS.onPrimary : COLORS.onSurfaceVariant}>
              TẤT CẢ ({SAMPLE_PACKAGES.length})
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('ready')}
            style={[styles.filterChip, activeTab === 'ready' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'ready' ? COLORS.onPrimary : COLORS.onSurfaceVariant}>
              CHỜ LẤY
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('in-transit')}
            style={[styles.filterChip, activeTab === 'in-transit' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'in-transit' ? COLORS.onPrimary : COLORS.onSurfaceVariant}>
              ĐANG GIAO
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('delivered')}
            style={[styles.filterChip, activeTab === 'delivered' && styles.filterChipActive]}>
            <AppText
              variant="label-sm"
              color={activeTab === 'delivered' ? COLORS.onPrimary : COLORS.onSurfaceVariant}>
              ĐÃ NHẬN
            </AppText>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Danh sách bưu phẩm dạng cuộn */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}>
        {filteredPackages.map((item) =>
          item.status === 'ready' ? (
            <PackageCard
              key={item.id}
              trackingNumber={item.trackingNumber}
              status={item.status}
              origin={item.origin}
              destination={item.destination}
              sentAt={item.sentAt}
              otp={item.otp}
            />
          ) : (
            <PackageListItem
              key={item.id}
              trackingNumber={item.trackingNumber}
              route={item.route}
              status={item.status}
              date={item.sentAt}
            />
          )
        )}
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
    paddingTop: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
  },
  filterScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 100,
  },
});
