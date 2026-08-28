import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchBar, PackageListItem } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, PackageStatus } from '@/constants/theme';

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

// Màn hình quản lý toàn bộ các đơn hàng Shipper đã gửi vào tủ sử dụng Tailwind CSS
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

  const readyCount = SHIPPER_ORDERS.filter((item) => item.status === 'ready').length;
  const deliveredCount = SHIPPER_ORDERS.filter((item) => item.status === 'delivered').length;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-5 pt-2.5 bg-white border-b border-surface-container">
        <AppText variant="headline-md" color={COLORS.onSurface} className="text-[20px] font-bold">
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

        {/* Thanh chuyển đổi bộ lọc trạng thái */}
        <View className="flex-row gap-2 py-2.5">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-full ${
              activeTab === 'all' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'all' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              Tất cả ({SHIPPER_ORDERS.length})
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('ready')}
            className={`px-3.5 py-1.5 rounded-full ${
              activeTab === 'ready' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'ready' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              Đang lưu tủ ({readyCount})
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('delivered')}
            className={`px-3.5 py-1.5 rounded-full ${
              activeTab === 'delivered' ? 'bg-primary' : 'bg-surface-container-low'
            }`}>
            <AppText
              variant="label-sm"
              color={activeTab === 'delivered' ? COLORS.onPrimary : COLORS.onSurfaceVariant}
              className="text-[11px] font-semibold">
              Cư dân đã lấy ({deliveredCount})
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Danh sách đơn hàng dạng cuộn */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 100 }}>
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
