import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Avatar } from '@/components/atoms/Avatar';
import { AppText } from '@/components/atoms/AppText';
import { AppButton } from '@/components/atoms/AppButton';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { useAuthStore } from '@/src/store/useAuthStore';
import { COLORS, RADIUS, SHADOW } from '@/constants/theme';

// Màn hình hồ sơ Shipper và quản lý thông tin đơn vị giao vận với typography tinh chỉnh
export default function ShipperProfileScreen() {
  const router = useRouter();
  const { setRole } = useAuthStore();

  // Xử lý chuyển đổi vai trò về Cư Dân
  const handleSwitchToResident = () => {
    setRole('RESIDENT');
    router.replace('/(tabs)' as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header thông tin Shipper */}
        <View style={[styles.profileCard, SHADOW.level1]}>
          <Avatar name="Nguyễn Văn Giao" size={68} />
          <View style={styles.nameBlock}>
            <AppText variant="headline-md" color={COLORS.onSurface} className="text-[19px] font-bold">
              Nguyễn Văn Giao
            </AppText>
            <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] mt-0.5">
              +84 912 345 678
            </AppText>
            <View style={styles.rolePill}>
              <AppText variant="label-sm" color={COLORS.primary} uppercase className="text-[11px] font-bold">
                ĐƠN VỊ: GHTK EXPRESS (#GH-8829)
              </AppText>
            </View>
          </View>
        </View>

        {/* Thẻ thống kê hiệu suất giao hàng tháng */}
        <SectionHeader title="Hiệu suất giao hàng tháng này" />

        <View style={[styles.statsCard, SHADOW.level1]}>
          <View style={styles.statItem}>
            <AppText variant="headline-lg" color={COLORS.primary} className="text-[26px] font-extrabold mb-0.5">
              284
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[10px]">
              ĐƠN ĐÃ GIAO
            </AppText>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <AppText variant="headline-lg" color={COLORS.success} className="text-[26px] font-extrabold mb-0.5">
              99.2%
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[10px]">
              TỈ LỆ THÀNH CÔNG
            </AppText>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <AppText variant="headline-lg" color={COLORS.onSurface} className="text-[26px] font-extrabold mb-0.5">
              4.9★
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[10px]">
              ĐÁNH GIÁ
            </AppText>
          </View>
        </View>

        {/* Chuyển đổi vai trò về Cư Dân */}
        <SectionHeader title="Chuyển đổi vai trò" />

        <View style={[styles.modeCard, SHADOW.level1]}>
          <View style={styles.modeIconBox}>
            <MaterialCommunityIcons name="home-account" size={26} color={COLORS.primary} />
          </View>

          <View style={styles.modeTextCol}>
            <AppText variant="label-md" color={COLORS.onSurface} className="text-[14px] font-bold">
              Chuyển sang Chế Độ Cư Dân
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px] mt-0.5">
              Mở giao diện Cư Dân để nhận thông báo OTP và mở tủ nhận bưu phẩm của bạn
            </AppText>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSwitchToResident}
            style={styles.switchButton}>
            <AppText variant="label-sm" color={COLORS.primary} className="text-[12px] font-bold">
              Đổi
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Cài đặt & Trợ giúp */}
        <SectionHeader title="Hỗ trợ & Cài đặt" />

        <View style={[styles.cardContainer, SHADOW.level1]}>
          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
            <MaterialCommunityIcons name="face-agent" size={20} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="text-[13px] ml-3 flex-1">
              Báo cáo sự cố kẹt khóa Solenoid / Tủ hỏng
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={COLORS.outline} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
            <Ionicons name="document-text-outline" size={20} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} className="text-[13px] ml-3 flex-1">
              Quy chế giao nhận bưu phẩm tại Smart Locker
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={COLORS.outline} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoutContainer}>
          <AppButton
            variant="tertiary"
            label="Đăng Xuất Tài Khoản"
            onPress={() => {}}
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
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  nameBlock: {
    alignItems: 'center',
    marginTop: 10,
  },
  rolePill: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.surfaceContainer,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  modeIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modeTextCol: {
    flex: 1,
  },
  switchButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerLow,
    marginLeft: 8,
  },
  cardContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceContainer,
    marginVertical: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  logoutContainer: {
    marginTop: 20,
  },
});
