import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { SectionHeader, PageHeader } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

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
  { id: 'b-2', slotNumber: 'B02', size: 'S', status: 'occupied' },
  { id: 'b-3', slotNumber: 'B03', size: 'M', status: 'empty' },
  { id: 'b-4', slotNumber: 'B04', size: 'M', status: 'occupied' },
  { id: 'b-5', slotNumber: 'B05', size: 'L', status: 'empty' },
  { id: 'b-6', slotNumber: 'B06', size: 'L', status: 'occupied' },
];

// Màn hình tra cứu bản đồ và trạng thái trực quan 2D các trạm tủ
export default function LockersScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Top Header cố định chuyên nghiệp */}
      <PageHeader
        showBack={false}
        title="Hệ Thống Trạm Tủ"
        subtitle="Giám sát trạng thái thời gian thực các trạm tủ"
        icon={<Ionicons name="location" size={20} color={COLORS.primary} />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 100 }}>
        {/* Trạm Sảnh A */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh A - Chung Cư Green Park"
          slots={STATION_A_SLOTS}
        />

        {/* Trạm Sảnh B */}
        <LockerGrid
          stationName="Trạm Tủ Sảnh B - Chung Cư Green Park"
          slots={STATION_B_SLOTS}
        />

        {/* Hướng dẫn quy trình lấy hàng vật lý tại trạm tủ */}
        <SectionHeader title="Hướng dẫn nhận bưu phẩm" />

        <View
          className="bg-white rounded-xl p-4 border border-surface-container my-2"
          style={SHADOW.level1}>
          <View className="flex-row items-start my-2">
            <View className="w-7 h-7 rounded-full bg-primary items-center justify-center mr-3 mt-0.5">
              <AppText variant="label-sm" color={COLORS.onPrimary} className="font-bold">
                1
              </AppText>
            </View>
            <View className="flex-1">
              <AppText variant="label-md" color={COLORS.onSurface} className="font-bold mb-0.5">
                Đến vị trí trạm tủ
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Kiểm tra đúng trạm tủ ghi trong đơn hàng (Ví dụ: Sảnh A hoặc Sảnh B)
              </AppText>
            </View>
          </View>

          <View className="flex-row items-start my-2">
            <View className="w-7 h-7 rounded-full bg-primary items-center justify-center mr-3 mt-0.5">
              <AppText variant="label-sm" color={COLORS.onPrimary} className="font-bold">
                2
              </AppText>
            </View>
            <View className="flex-1">
              <AppText variant="label-md" color={COLORS.onSurface} className="font-bold mb-0.5">
                Nhập mã OTP hoặc Mở từ xa
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Nhập 6 số OTP trên màn hình cảm ứng của trạm hoặc bấm nút mở từ xa trên app
              </AppText>
            </View>
          </View>

          <View className="flex-row items-start my-2">
            <View className="w-7 h-7 rounded-full bg-primary items-center justify-center mr-3 mt-0.5">
              <AppText variant="label-sm" color={COLORS.onPrimary} className="font-bold">
                3
              </AppText>
            </View>
            <View className="flex-1">
              <AppText variant="label-md" color={COLORS.onSurface} className="font-bold mb-0.5">
                Lấy bưu phẩm & Đóng cửa
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Chốt điện Solenoid tự bật mở, lấy gói hàng và đóng chặt cửa tủ lại
              </AppText>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
