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

// Màn hình thông tin tài khoản cá nhân và quản lý ủy quyền nhận hộ của Cư Dân
export default function ResidentProfileScreen() {
  const router = useRouter();
  const { setRole } = useAuthStore();

  // Xử lý chuyển đổi vai trò sang Shipper
  const handleSwitchToShipper = () => {
    setRole('SHIPPER');
    router.replace('/(shipper)' as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header thông tin cá nhân */}
        <View style={[styles.profileCard, SHADOW.level1]}>
          <Avatar name="Nguyễn Văn A" size={72} />
          <View style={styles.nameBlock}>
            <AppText variant="headline-md" color={COLORS.onSurface}>
              Nguyễn Văn A
            </AppText>
            <AppText variant="body-md" color={COLORS.onSurfaceVariant}>
              +84 987 654 321
            </AppText>
            <View style={styles.rolePill}>
              <AppText variant="label-sm" color={COLORS.primary} uppercase>
                CƯ DÂN CĂN HỘ 12B - TÒA A
              </AppText>
            </View>
          </View>
        </View>

        {/* Thẻ chuyển đổi vai trò sang Shipper */}
        <SectionHeader title="Chế độ hoạt động" />

        <View style={[styles.modeCard, SHADOW.level1]}>
          <View style={styles.modeIconBox}>
            <MaterialCommunityIcons
              name="truck-delivery"
              size={28}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.modeTextCol}>
            <AppText variant="label-md" color={COLORS.onSurface} style={styles.modeTitle}>
              Chuyển sang Chế Độ Shipper
            </AppText>
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
              Mở giao diện Shipper để quét mã vận đơn và mở tủ gửi bưu phẩm vào trạm
            </AppText>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSwitchToShipper}
            style={styles.switchButton}>
            <AppText variant="label-sm" color={COLORS.primary}>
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

        <View style={[styles.cardContainer, SHADOW.level1]}>
          <View style={styles.delegateRow}>
            <Avatar name="Trần Thị B" size={40} />
            <View style={styles.delegateInfo}>
              <AppText variant="label-md" color={COLORS.onSurface} style={styles.boldText}>
                Trần Thị B (Vợ)
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                +84 912 345 678
              </AppText>
            </View>
            <View style={styles.activeTag}>
              <AppText variant="label-sm" color={COLORS.success}>
                Hoạt động
              </AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.delegateRow}>
            <Avatar name="Nguyễn Văn C" size={40} />
            <View style={styles.delegateInfo}>
              <AppText variant="label-md" color={COLORS.onSurface} style={styles.boldText}>
                Nguyễn Văn C (Con)
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurfaceVariant}>
                +84 933 888 999
              </AppText>
            </View>
            <View style={styles.activeTag}>
              <AppText variant="label-sm" color={COLORS.success}>
                Hoạt động
              </AppText>
            </View>
          </View>
        </View>

        {/* Cài đặt & Đăng xuất */}
        <SectionHeader title="Cài đặt hệ thống" />

        <View style={[styles.cardContainer, SHADOW.level1]}>
          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} style={styles.settingText}>
              Cài đặt thông báo Push Notification
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={COLORS.outline} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity activeOpacity={0.7} style={styles.settingRow}>
            <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.outline} />
            <AppText variant="body-md" color={COLORS.onSurface} style={styles.settingText}>
              Bảo mật mã OTP & Xác thực 2 bước
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={COLORS.outline} />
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
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  nameBlock: {
    alignItems: 'center',
    marginTop: 12,
  },
  rolePill: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  modeIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontWeight: '700',
    marginBottom: 2,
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
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  delegateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  delegateInfo: {
    flex: 1,
    marginLeft: 12,
  },
  boldText: {
    fontWeight: '700',
  },
  activeTag: {
    backgroundColor: COLORS.successContainer,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceContainer,
    marginVertical: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingText: {
    flex: 1,
    marginLeft: 12,
  },
  logoutContainer: {
    marginTop: 24,
  },
});
