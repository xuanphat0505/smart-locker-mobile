import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Avatar } from '@/components/atoms/Avatar';
import { AppText } from '@/components/atoms/AppText';
import { AppButton } from '@/components/atoms/AppButton';
import { SectionHeader, PageHeader } from '@/components/molecules';
import { useAuthStore } from '@/src/store/useAuthStore';
import { COLORS, SHADOW } from '@/constants/theme';

// Màn hình hồ sơ Shipper và quản lý thông tin đơn vị giao vận sử dụng Tailwind CSS
export default function ShipperProfileScreen() {
  const router = useRouter();
  const { setRole, logout } = useAuthStore();

  // Xử lý chuyển đổi vai trò về Cư Dân
  const handleSwitchToResident = () => {
    setRole('RESIDENT');
    router.replace('/(tabs)' as any);
  };

  // Xử lý đăng xuất tài khoản về màn hình đăng nhập
  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login' as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Top Header cố định chuyên nghiệp */}
      <PageHeader
        showBack={false}
        title="Tài Khoản Shipper"
        subtitle="Quản lý đơn vị giao vận & hiệu suất"
        icon={<Ionicons name="person" size={20} color={COLORS.primary} />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 100 }}>
        {/* Header thông tin Shipper */}
        <View
          className="bg-white rounded-xl p-5 items-center border border-surface-container my-1"
          style={SHADOW.level1}>
          <Avatar name="Nguyễn Văn Giao" size={72} />
          <View className="items-center mt-3">
            <AppText variant="headline-md" color={COLORS.onSurface} className="text-[19px] font-bold">
              Nguyễn Văn Giao
            </AppText>
            <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] mt-0.5">
              +84 912 345 678
            </AppText>
            <View className="bg-primary-fixed px-3 py-1 rounded-full mt-2">
              <AppText variant="label-sm" color={COLORS.primary} uppercase className="text-[11px] font-bold">
                ĐƠN VỊ: GHTK EXPRESS (#GH-8829)
              </AppText>
            </View>
          </View>
        </View>

        {/* Thẻ thống kê hiệu suất giao hàng tháng */}
        <SectionHeader title="Hiệu suất giao hàng tháng này" />

        <View
          className="flex-row items-center justify-around bg-white rounded-xl p-3.5 border border-surface-container my-1"
          style={SHADOW.level1}>
          <View className="flex-1 items-center">
            <AppText variant="headline-md" color={COLORS.primary} className="text-[20px] font-bold">
              284
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
              Đã giao
            </AppText>
          </View>

          <View className="w-[1px] h-7 bg-surface-container" />

          <View className="flex-1 items-center">
            <AppText variant="headline-md" color={COLORS.success} className="text-[20px] font-bold">
              99.2%
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
              Tỉ lệ thành công
            </AppText>
          </View>

          <View className="w-[1px] h-7 bg-surface-container" />

          <View className="flex-1 items-center">
            <AppText variant="headline-md" color={COLORS.onSurface} className="text-[20px] font-bold">
              4.9★
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[11px] text-center mt-0.5 font-medium">
              Đánh giá
            </AppText>
          </View>
        </View>

        {/* Chuyển đổi vai trò về Cư Dân */}
        <SectionHeader title="Chuyển đổi vai trò" />

        <View
          className="flex-row items-center bg-white rounded-xl p-4 border border-surface-container my-1"
          style={SHADOW.level1}>
          <View className="w-12 h-12 rounded-xl bg-primary-fixed items-center justify-center mr-3">
            <MaterialCommunityIcons name="home-account" size={26} color={COLORS.primary} />
          </View>

          <View className="flex-1">
            <AppText variant="label-md" color={COLORS.onSurface} className="font-bold mb-0.5">
              Chuyển sang Chế Độ Cư Dân
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px] leading-[18px]">
              Mở giao diện Cư Dân để nhận thông báo OTP và mở tủ nhận bưu phẩm của bạn
            </AppText>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSwitchToResident}
            className="px-3 py-1.5 rounded-md bg-surface-container-low ml-2">
            <AppText variant="label-sm" color={COLORS.primary} className="font-bold">
              Đổi
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Cài đặt & Trợ giúp */}
        <SectionHeader title="Hỗ trợ & Cài đặt" />

        <View
          className="bg-white rounded-xl p-4 border border-surface-container my-1"
          style={SHADOW.level1}>
          <TouchableOpacity activeOpacity={0.7} className="flex-row items-center py-1">
            <MaterialCommunityIcons name="face-agent" size={20} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="text-[14px] ml-3 flex-1">
              Báo cáo sự cố kẹt khóa Solenoid / Tủ hỏng
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={COLORS.outline} />
          </TouchableOpacity>

          <View className="h-[1px] bg-surface-container my-3" />

          <TouchableOpacity activeOpacity={0.7} className="flex-row items-center py-1">
            <Ionicons name="document-text-outline" size={20} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="text-[14px] ml-3 flex-1">
              Quy chế giao nhận bưu phẩm tại Smart Locker
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={COLORS.outline} />
          </TouchableOpacity>
        </View>

        <View className="mt-6">
          <AppButton
            variant="tertiary"
            label="Đăng Xuất Tài Khoản"
            onPress={handleLogout}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
