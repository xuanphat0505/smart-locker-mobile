import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchBar, PackageCard, PackageListItem } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, PackageStatus } from '@/constants/theme';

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

const MOCK_PACKAGES: PackageItemData[] = [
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
    trackingNumber: '#VN-88710',
    route: 'Trạm Sảnh A → Ngăn 02 (Size S)',
    origin: 'Kho Phân Loại Long Biên',
    destination: 'Trạm Tủ Sảnh A',
    status: 'in-transit',
    sentAt: 'Hôm nay, 08:30',
  },
  {
    id: '3',
    trackingNumber: '#VN-77192',
    route: 'Trạm Sảnh B → Ngăn 05 (Size L)',
    origin: 'Trạm Tủ Sảnh B (Green Park)',
    destination: 'Ngăn số 05 (Size L)',
    status: 'delivered',
    sentAt: '24/08/2026',
  },
  {
    id: '4',
    trackingNumber: '#VN-66231',
    route: 'Trạm Sảnh A → Ngăn 01 (Size S)',
    origin: 'Trạm Tủ Sảnh A (Green Park)',
    destination: 'Ngăn số 01 (Size S)',
    status: 'delivered',
    sentAt: '20/08/2026',
  },
];

// Màn hình quản lý và tra cứu toàn bộ danh sách bưu phẩm
export default function ShipmentsScreen() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Lọc bưu phẩm theo trạng thái tab và từ khóa tìm kiếm
  const filteredPackages = MOCK_PACKAGES.filter((item) => {
    const matchTab = activeTab === 'all' ? true : item.status === activeTab;
    const matchSearch =
      item.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.route.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header & Thanh tìm kiếm */}
      <View className="px-5 pt-3 bg-white border-b border-surface-container">
        <AppText variant="headline-lg" color={COLORS.onSurface} className="font-bold">
          Tra Cứu Bưu Phẩm
        </AppText>

        <SearchBar
          placeholder="Tìm theo mã vận đơn..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Thanh chuyển đổi bộ lọc trạng thái */}
        <View className="flex-row gap-2 py-3">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-full ${
              activeTab === 'all' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'all' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="font-semibold text-[11px]">
              TẤT CẢ ({MOCK_PACKAGES.length})
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('ready')}
            className={`px-3.5 py-2 rounded-full ${
              activeTab === 'ready' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'ready' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="font-semibold text-[11px]">
              SẴN SÀNG (1)
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('in-transit')}
            className={`px-3.5 py-2 rounded-full ${
              activeTab === 'in-transit' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'in-transit' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="font-semibold text-[11px]">
              ĐANG GIAO (1)
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('delivered')}
            className={`px-3.5 py-2 rounded-full ${
              activeTab === 'delivered' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'delivered' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="font-semibold text-[11px]">
              ĐÃ LẤY (2)
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Danh sách bưu phẩm dạng cuộn */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 100 }}>
        {filteredPackages.map((item) => {
          if (item.status === 'ready') {
            return (
              <PackageCard
                key={item.id}
                trackingNumber={item.trackingNumber}
                status={item.status}
                origin={item.origin}
                destination={item.destination}
                sentAt={item.sentAt}
                otp={item.otp}
                actionLabel="Bấm Mở Tủ Từ Xa"
                onActionPress={() => {}}
              />
            );
          }

          return (
            <PackageListItem
              key={item.id}
              trackingNumber={item.trackingNumber}
              route={item.route}
              status={item.status}
              date={item.sentAt}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
