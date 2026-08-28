import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/organisms/AppHeader';
import { ShipperKpiCard, SectionHeader, PackageListItem } from '@/components/molecules';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

// Màn hình trang chủ phân hệ Shipper (Shipper Dashboard) sử dụng Tailwind CSS
export default function ShipperHomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {/* Header Shipper */}
        <AppHeader
          title="DiyeAsi Shipper"
          greeting="Xin chào, Nguyễn Văn Giao 👋"
          unreadCount={3}
          userName="Nguyễn Văn Giao"
          onNotificationPress={() => {}}
          onAvatarPress={() => router.push('/(shipper)/profile' as any)}
        />

        {/* Thẻ thống kê KPI giao hàng trong ngày */}
        <ShipperKpiCard
          deliveredToday={12}
          storedPending={2}
          availableSlots={6}
          carrierName="GHTK Express"
          shipperCode="#GH-8829"
        />

        {/* Nút Hero Action gửi hàng vào tủ */}
        <View className="my-2">
          <AppButton
            variant="primary"
            label="Quét mã gửi hàng vào tủ"
            icon={<MaterialCommunityIcons name="cube-send" size={20} color={COLORS.onPrimary} />}
            onPress={() => router.push('/deposit' as any)}
          />
        </View>

        {/* Danh sách trạm tủ khả dụng gần Shipper */}
        <SectionHeader
          title="Trạm tủ gần bạn có ngăn trống"
          seeAllLabel="Xem tất cả"
          onSeeAll={() => router.push('/(shipper)/stations' as any)}
        />

        <View
          className="bg-white rounded-xl p-3 my-1 border border-surface-container"
          style={SHADOW.level1}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="location" size={16} color={COLORS.primary} />
              <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px] font-bold">
                Chung cư Green Park (Sảnh A)
              </AppText>
            </View>
            <View className="bg-primary-fixed px-2 py-0.5 rounded-full">
              <AppText variant="label-sm" color={COLORS.primary} className="text-[11px] font-semibold">
                Cách 150m
              </AppText>
            </View>
          </View>

          <View className="h-[1px] bg-surface-container my-2" />

          <View className="flex-row gap-2">
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size S: <AppText variant="label-sm" color={COLORS.success} className="text-[11px] font-bold">2 trống</AppText>
              </AppText>
            </View>
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size M: <AppText variant="label-sm" color={COLORS.success} className="text-[11px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size L: <AppText variant="label-sm" color={COLORS.success} className="text-[11px] font-bold">1 trống</AppText>
              </AppText>
            </View>
          </View>
        </View>

        <View
          className="bg-white rounded-xl p-3 my-1 border border-surface-container"
          style={SHADOW.level1}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="location" size={16} color={COLORS.primary} />
              <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px] font-bold">
                Chung cư Green Park (Sảnh B)
              </AppText>
            </View>
            <View className="bg-primary-fixed px-2 py-0.5 rounded-full">
              <AppText variant="label-sm" color={COLORS.primary} className="text-[11px] font-semibold">
                Cách 300m
              </AppText>
            </View>
          </View>

          <View className="h-[1px] bg-surface-container my-2" />

          <View className="flex-row gap-2">
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size S: <AppText variant="label-sm" color={COLORS.success} className="text-[11px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size M: <AppText variant="label-sm" color={COLORS.success} className="text-[11px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View className="flex-1 bg-surface-container-low py-1.5 px-2 rounded-md items-center">
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px]">
                Size L: <AppText variant="label-sm" color={COLORS.error} className="text-[11px] font-bold">0 trống</AppText>
              </AppText>
            </View>
          </View>
        </View>

        {/* Lịch sử bưu phẩm vừa gửi gần đây */}
        <SectionHeader
          title="Bưu phẩm vừa gửi gần nhất"
          seeAllLabel="Lịch sử đơn"
          onSeeAll={() => router.push('/(shipper)/orders' as any)}
        />

        <View className="bg-white rounded-xl px-4 border border-surface-container mb-4">
          <PackageListItem
            trackingNumber="#VN-99204"
            route="SĐT: 0987***321 → Sảnh A (Ngăn 04)"
            status="ready"
            date="Hôm nay, 10:15"
          />
          <PackageListItem
            trackingNumber="#VN-88210"
            route="SĐT: 0912***654 → Sảnh A (Ngăn 01)"
            status="delivered"
            date="Hôm nay, 08:30"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
