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

// Màn hình thông tin tài khoản cá nhân và quản lý ủy quyền nhận hộ của Cư Dân sử dụng Tailwind CSS
export default function ResidentProfileScreen() {
  const router = useRouter();
  const { setRole, logout } = useAuthStore();

  // Xử lý chuyển đổi vai trò sang Shipper
  const handleSwitchToShipper = () => {
    setRole('SHIPPER');
    router.replace('/(shipper)' as any);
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
        title="Tài Khoản Cá Nhân"
        subtitle="Quản lý căn hộ & ủy quyền nhận hộ"
        icon={<Ionicons name="person" size={20} color={COLORS.primary} />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 100 }}>
        {/* Header thông tin cá nhân */}
        <View
          className="bg-white rounded-xl p-5 items-center border border-surface-container my-1"
          style={SHADOW.level1}>
          <Avatar name="Nguyễn Văn A" size={72} />
          <View className="items-center mt-3">
            <AppText variant="headline-md" color={COLORS.onSurface} className="font-bold">
              Nguyễn Văn A
            </AppText>
            <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="mt-0.5">
              +84 987 654 321
            </AppText>
            <View className="bg-primary-fixed px-3 py-1 rounded-full mt-2">
              <AppText variant="label-sm" color={COLORS.primary} uppercase className="font-bold text-[11px]">
                CƯ DÂN CĂN HỘ 12B - TÒA A
              </AppText>
            </View>
          </View>
        </View>

        {/* Thẻ chuyển đổi vai trò sang Shipper */}
        <SectionHeader title="Chế độ hoạt động" />

        <View
          className="flex-row items-center bg-white rounded-xl p-4 border border-surface-container my-1"
          style={SHADOW.level1}>
          <View className="w-12 h-12 rounded-xl bg-primary-fixed items-center justify-center mr-3">
            <MaterialCommunityIcons
              name="truck-delivery"
              size={28}
              color={COLORS.primary}
            />
          </View>

          <View className="flex-1">
            <AppText variant="label-md" color={COLORS.onSurface} className="font-bold mb-0.5">
              Chuyển sang Chế Độ Shipper
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px] leading-[18px]">
              Mở giao diện Shipper để quét mã vận đơn và mở tủ gửi bưu phẩm vào trạm
            </AppText>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSwitchToShipper}
            className="px-3 py-1.5 rounded-md bg-surface-container-low ml-2">
            <AppText variant="label-sm" color={COLORS.primary} className="font-bold">
              Đổi
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Danh sách người thân ủy quyền nhận hộ */}
        <SectionHeader
          title="Người nhận hộ được ủy quyền"
          seeAllLabel="+ Thêm"
          onSeeAll={() => {}}
        />

        <View
          className="bg-white rounded-xl p-4 border border-surface-container my-1"
          style={SHADOW.level1}>
          <View className="flex-row items-center">
            <Avatar name="Trần Thị B" size={40} />
            <View className="flex-1 ml-3">
              <AppText variant="label-md" color={COLORS.onSurface} className="font-bold">
                Trần Thị B (Vợ)
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                +84 912 345 678
              </AppText>
            </View>
            <View className="bg-success-container px-2 py-1 rounded-full">
              <AppText variant="label-sm" color={COLORS.success} className="font-semibold text-[11px]">
                Hoạt động
              </AppText>
            </View>
          </View>

          <View className="h-[1px] bg-surface-container my-3" />

          <View className="flex-row items-center">
            <Avatar name="Nguyễn Văn C" size={40} />
            <View className="flex-1 ml-3">
              <AppText variant="label-md" color={COLORS.onSurface} className="font-bold">
                Nguyễn Văn C (Con)
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                +84 933 888 999
              </AppText>
            </View>
            <View className="bg-success-container px-2 py-1 rounded-full">
              <AppText variant="label-sm" color={COLORS.success} className="font-semibold text-[11px]">
                Hoạt động
              </AppText>
            </View>
          </View>
        </View>

        {/* Cài đặt & Đăng xuất */}
        <SectionHeader title="Cài đặt hệ thống" />

        <View
          className="bg-white rounded-xl p-4 border border-surface-container my-1"
          style={SHADOW.level1}>
          <TouchableOpacity activeOpacity={0.7} className="flex-row items-center py-1">
            <Ionicons name="notifications-outline" size={22} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="flex-1 ml-3 text-[14px]">
              Cài đặt thông báo Push Notification
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={COLORS.outline} />
          </TouchableOpacity>

          <View className="h-[1px] bg-surface-container my-3" />

          <TouchableOpacity activeOpacity={0.7} className="flex-row items-center py-1">
            <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="flex-1 ml-3 text-[14px]">
              Bảo mật mã OTP & Xác thực 2 bước
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={COLORS.outline} />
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
