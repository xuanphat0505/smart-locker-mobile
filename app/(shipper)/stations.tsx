import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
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

// Màn hình tra cứu mạng lưới các trạm tủ còn ngăn trống dành cho Shipper với typography tinh chỉnh
export default function ShipperStationsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleBox}>
          <AppText variant="headline-lg" color={COLORS.onSurface} className="text-[24px] font-bold">
            Trạm Tủ Khả Dụng 📍
          </AppText>
          <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] mt-0.5">
            Tìm trạm tủ còn ngăn trống gần tuyến đường giao hàng của bạn
          </AppText>
        </View>

        {/* Trạm Sảnh A */}
        <View style={styles.stationBlock}>
          <LockerGrid
            stationName="Trạm Tủ Sảnh A - Green Park"
            slots={STATION_A_SLOTS}
          />
          <AppButton
            variant="secondary"
            label="Chọn Trạm Sảnh A Để Gửi Hàng"
            onPress={() => router.push('/deposit' as any)}
          />
        </View>

        {/* Trạm Sảnh B */}
        <View style={styles.stationBlock}>
          <LockerGrid
            stationName="Trạm Tủ Sảnh B - Green Park"
            slots={STATION_B_SLOTS}
          />
          <AppButton
            variant="secondary"
            label="Chọn Trạm Sảnh B Để Gửi Hàng"
            onPress={() => router.push('/deposit' as any)}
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
    paddingTop: 12,
    paddingBottom: 100,
  },
  titleBox: {
    marginBottom: 6,
  },
  stationBlock: {
    marginBottom: 16,
  },
});
