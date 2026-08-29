import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LockerGrid, LockerGridSlot } from '@/components/organisms/LockerGrid';
import { SectionHeader, PageHeader } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { COLORS, SHADOW } from '@/constants/theme';

// Dữ liệu mô phỏng sơ đồ trạm Sảnh A theo ma trận 11 ngăn thực tế
const STATION_A_SLOTS: LockerGridSlot[] = [
  { id: 'a-01', slotNumber: '01', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-02', slotNumber: '02', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'a-03', slotNumber: '03', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-04', slotNumber: '04', size: 'M', status: 'yours', colSpan: 2 },
  { id: 'a-05', slotNumber: '05', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-06', slotNumber: '06', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-07', slotNumber: '07', size: 'S', status: 'maintenance', colSpan: 1 },
  { id: 'a-08', slotNumber: '08', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'a-09', slotNumber: '09', size: 'L', status: 'empty', colSpan: 3 },
  { id: 'a-10', slotNumber: '10', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'a-11', slotNumber: '11', size: 'M', status: 'empty', colSpan: 2 },
];

// Dữ liệu mô phỏng trạm Sảnh B
const STATION_B_SLOTS: LockerGridSlot[] = [
  { id: 'b-01', slotNumber: '01', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'b-02', slotNumber: '02', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'b-03', slotNumber: '03', size: 'S', status: 'empty', colSpan: 1 },
  { id: 'b-04', slotNumber: '04', size: 'M', status: 'occupied', colSpan: 2 },
  { id: 'b-05', slotNumber: '05', size: 'S', status: 'occupied', colSpan: 1 },
  { id: 'b-06', slotNumber: '06', size: 'L', status: 'empty', colSpan: 3 },
];

// Màn hình tra cứu bản đồ và trạng thái trực quan 2D các trạm tủ dành cho Cư Dân
export default function LockersScreen() {
  const router = useRouter();

  // Xử lý khi nhấn nút hành động mở ngăn tủ
  const handleActionPress = (slot: LockerGridSlot) => {
    if (slot.status === 'yours') {
      router.push({
        pathname: '/package-details' as any,
        params: {
          trackingNumber: '#VN-99204',
          lockerSlot: slot.slotNumber,
          stationName: 'Green Park Residence - Tower A',
          otp: '849201',
        },
      });
    }
  };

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
        {/* Trạm Sảnh A — Ma trận 11 ngăn thực tế */}
        <LockerGrid
          stationName="Green Park Residence - Tower A"
          locationLabel="LOCATION • SẢNH A"
          slots={STATION_A_SLOTS}
          actionLabel="Mở Khóa Ngăn Này"
          onActionPress={handleActionPress}
        />

        {/* Trạm Sảnh B */}
        <View className="mt-4">
          <LockerGrid
            stationName="Green Park Residence - Tower B"
            locationLabel="LOCATION • SẢNH B"
            slots={STATION_B_SLOTS}
            actionLabel="Xem Chi Tiết Ngăn"
          />
        </View>

        {/* Hướng dẫn quy trình lấy hàng vật lý tại trạm tủ */}
        <SectionHeader title="Hướng dẫn nhận bưu phẩm" />

        <View
          className="bg-white rounded-2xl p-4 border border-surface-container my-2"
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
