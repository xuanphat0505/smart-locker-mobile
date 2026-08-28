import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, RADIUS, SHADOW } from '@/constants/theme';

const STATION_A_SLOTS: LockerGridSlot[] = [
  { id: 'a-1', slotNumber: 'A01', size: 'S', status: 'empty' },
  { id: 'a-2', slotNumber: 'A02', size: 'S', status: 'occupied' },
  { id: 'a-3', slotNumber: 'A03', size: 'M', status: 'empty' },
  { id: 'a-4', slotNumber: 'A04', size: 'M', status: 'yours' },
  { id: 'a-5', slotNumber: 'A05', size: 'M', status: 'empty' },
  { id: 'a-6', slotNumber: 'A06', size: 'L', status: 'occupied' },
  { id: 'a-7', slotNumber: 'A07', size: 'L', status: 'maintenance' },
  { id: 'a-8', slotNumber: 'A08', size: 'S', status: 'empty' },
];

const STATION_B_SLOTS: LockerGridSlot[] = [
  { id: 'b-1', slotNumber: 'B01', size: 'S', status: 'empty' },
  { id: 'b-2', slotNumber: 'B02', size: 'S', status: 'empty' },
  { id: 'b-3', slotNumber: 'B03', size: 'M', status: 'occupied' },
  { id: 'b-4', slotNumber: 'B04', size: 'M', status: 'empty' },
  { id: 'b-5', slotNumber: 'B05', size: 'M', status: 'occupied' },
  { id: 'b-6', slotNumber: 'B06', size: 'L', status: 'empty' },
];

// Màn hình tra cứu bản đồ và trạng thái trực quan 2D các trạm tủ
export default function LockersScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleBox}>
          <AppText variant="headline-lg" color={COLORS.onSurface}>
            Trạm Tủ Thông Minh 📍
          </AppText>
          <AppText variant="body-md" color={COLORS.onSurfaceVariant}>
            Giám sát số lượng ngăn trống và trạng thái IoT thời gian thực
          </AppText>
        </View>

        {/* Trạm Tủ 1: Sảnh A */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh A - Chung Cư Green Park"
          slots={STATION_A_SLOTS}
        />

        {/* Trạm Tủ 2: Sảnh B */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh B - Chung Cư Green Park"
          slots={STATION_B_SLOTS}
        />

        {/* Thẻ hướng dẫn thao tác tại trạm tủ */}
        <SectionHeader title="Hướng dẫn sử dụng tủ" />

        <View style={[styles.guideCard, SHADOW.level1]}>
          <View style={styles.guideRow}>
            <View style={styles.guideIcon}>
              <MaterialCommunityIcons name="numeric-1-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.guideTextCol}>
              <AppText variant="label-md" color={COLORS.onSurface} style={styles.guideTitle}>
                Nhận thông báo mã OTP
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                Khi shipper giao hàng vào tủ, hệ thống tự sinh mã OTP 6 số gửi đến app của bạn.
              </AppText>
            </View>
          </View>

          <View style={styles.guideDivider} />

          <View style={styles.guideRow}>
            <View style={styles.guideIcon}>
              <MaterialCommunityIcons name="numeric-2-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.guideTextCol}>
              <AppText variant="label-md" color={COLORS.onSurface} style={styles.guideTitle}>
                Mở tủ nhận bưu phẩm
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                Nhập mã OTP trên màn hình bàn phím trạm tủ hoặc nhấn &quot;Mở Tủ Từ Xa&quot; trên app khi đứng gần.
              </AppText>
            </View>
          </View>

          <View style={styles.guideDivider} />

          <View style={styles.guideRow}>
            <View style={styles.guideIcon}>
              <MaterialCommunityIcons name="numeric-3-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.guideTextCol}>
              <AppText variant="label-md" color={COLORS.onSurface} style={styles.guideTitle}>
                Đóng chặt cửa tủ
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                Lấy bưu phẩm và đóng cửa tủ lại, cảm biến kép sẽ tự động hoàn tất giao dịch.
              </AppText>
            </View>
          </View>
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
    paddingTop: 12,
    paddingBottom: 100,
  },
  titleBox: {
    marginBottom: 8,
  },
  guideCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  guideIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  guideTextCol: {
    flex: 1,
  },
  guideTitle: {
    fontWeight: '700',
    marginBottom: 2,
  },
  guideDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceContainer,
    marginVertical: 12,
  },
});
