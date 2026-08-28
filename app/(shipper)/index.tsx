import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/organisms/AppHeader';
import { ShipperKpiCard } from '@/components/molecules/ShipperKpiCard';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { PackageListItem } from '@/components/molecules/PackageListItem';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, RADIUS, SHADOW } from '@/constants/theme';

// Màn hình trang chủ phân hệ Shipper (Shipper Dashboard) với typography tinh chỉnh
export default function ShipperHomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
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

        {/* Nút Hero Action gửi hàng lớn nổi bật nhất */}
        <View style={styles.heroButtonBox}>
          <AppButton
            variant="primary"
            label="📷 QUÉT MÃ GỬI HÀNG VÀO TỦ"
            icon={<MaterialCommunityIcons name="cube-send" size={22} color={COLORS.onPrimary} />}
            onPress={() => router.push('/deposit' as any)}
          />
        </View>

        {/* Danh sách trạm tủ khả dụng gần Shipper */}
        <SectionHeader
          title="Trạm tủ gần bạn có ngăn trống"
          seeAllLabel="Xem tất cả"
          onSeeAll={() => router.push('/(shipper)/stations' as any)}
        />

        <View style={[styles.stationCard, SHADOW.level1]}>
          <View style={styles.stationHeader}>
            <View style={styles.stationTitleRow}>
              <Ionicons name="location" size={18} color={COLORS.primary} />
              <AppText variant="label-md" color={COLORS.onSurface} className="text-[14px] font-bold">
                Chung cư Green Park (Sảnh A)
              </AppText>
            </View>
            <View style={styles.distancePill}>
              <AppText variant="label-sm" color={COLORS.primary} className="text-[11px] font-semibold">
                Cách 150m
              </AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.slotsBreakdown}>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size S: <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-bold">2 trống</AppText>
              </AppText>
            </View>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size M: <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size L: <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-bold">1 trống</AppText>
              </AppText>
            </View>
          </View>
        </View>

        <View style={[styles.stationCard, SHADOW.level1]}>
          <View style={styles.stationHeader}>
            <View style={styles.stationTitleRow}>
              <Ionicons name="location" size={18} color={COLORS.primary} />
              <AppText variant="label-md" color={COLORS.onSurface} className="text-[14px] font-bold">
                Chung cư Green Park (Sảnh B)
              </AppText>
            </View>
            <View style={styles.distancePill}>
              <AppText variant="label-sm" color={COLORS.primary} className="text-[11px] font-semibold">
                Cách 300m
              </AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.slotsBreakdown}>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size S: <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size M: <AppText variant="label-sm" color={COLORS.success} className="text-[12px] font-bold">1 trống</AppText>
              </AppText>
            </View>
            <View style={styles.slotBadge}>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
                Size L: <AppText variant="label-sm" color={COLORS.error} className="text-[12px] font-bold">0 trống</AppText>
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

        <View style={styles.listContainer}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  heroButtonBox: {
    marginVertical: 10,
  },
  stationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 14,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  stationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  distancePill: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceContainer,
    marginVertical: 10,
  },
  slotsBreakdown: {
    flexDirection: 'row',
    gap: 8,
  },
  slotBadge: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  listContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
    marginBottom: 16,
  },
});
