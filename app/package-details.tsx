import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { PageHeader } from '@/components/molecules';
import { AppText } from '@/components/atoms/AppText';
import { AppButton } from '@/components/atoms/AppButton';
import { OtpDisplay } from '@/components/atoms/OtpDisplay';
import { StatusChip } from '@/components/atoms/StatusChip';
import { ConfirmBottomSheet } from '@/components/organisms/ConfirmBottomSheet';
import { COLORS, SHADOW } from '@/constants/theme';

// Màn hình chi tiết bưu phẩm với mã OTP mở tủ và nút mở khóa từ xa
export default function PackageDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    trackingNumber?: string;
    lockerSlot?: string;
    stationName?: string;
    otp?: string;
  }>();

  const trackingNumber = params.trackingNumber || '#VN-99204';
  const lockerSlot = params.lockerSlot || '04';
  const stationName = params.stationName || 'Trạm Sảnh A (Green Park)';
  const otpCode = params.otp || '849201';

  const [countdownMinutes, setCountdownMinutes] = useState(44);
  const [countdownSeconds, setCountdownSeconds] = useState(59);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Bộ đếm ngược thời gian hết hạn mã OTP
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prevSec) => {
        if (prevSec > 0) return prevSec - 1;
        setCountdownMinutes((prevMin) => (prevMin > 0 ? prevMin - 1 : 0));
        return 59;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Xử lý xác nhận mở ngăn tủ từ xa
  const handleConfirmUnlock = () => {
    setIsUnlockModalOpen(false);
    setIsUnlocked(true);
  };

  // Chia sẻ mã OTP với người thân được ủy quyền
  const handleShareOtp = async () => {
    await Share.share({
      message: `Mã OTP mở tủ Smart Locker của bạn: ${otpCode}\nMã vận đơn: ${trackingNumber}\nVị trí: Ngăn ${lockerSlot} — ${stationName}`,
    });
  };

  const countdownLabel = `${String(countdownMinutes).padStart(2, '0')}:${String(countdownSeconds).padStart(2, '0')}`;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <PageHeader
        title="Chi Tiết Bưu Phẩm"
        showBack={true}
        alignTitle="center"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 100 }}>

        {/* Badge trạng thái sẵn sàng nổi bật */}
        <View className="items-center mb-4">
          <View
            className="flex-row items-center px-4 py-2 rounded-full gap-2"
            style={{ backgroundColor: isUnlocked ? '#dcfce7' : '#fef3c7' }}>
            <View
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: isUnlocked ? COLORS.success : '#f59e0b' }}
            />
            <AppText
              variant="label-sm"
              color={isUnlocked ? COLORS.success : '#b45309'}
              className="text-[12px] font-bold">
              {isUnlocked ? 'ĐÃ MỞ KHÓA THÀNH CÔNG' : 'SẴN SÀNG NHẬN HÀNG'}
            </AppText>
          </View>
        </View>

        {/* Thẻ mã OTP nổi bật trung tâm */}
        <View
          className="bg-white rounded-2xl p-5 items-center border border-surface-container mb-4"
          style={SHADOW.level1}>
          <AppText
            variant="label-sm"
            color={COLORS.outline}
            uppercase
            className="text-[10px] tracking-wider font-semibold mb-2">
            MÃ OTP MỞ KHÓA TỦ
          </AppText>

          {/* Mã OTP hiển thị cực lớn theo mẫu thiết kế */}
          <OtpDisplay otp={otpCode} />

          {/* Đồng hồ đếm ngược hết hạn */}
          <View className="flex-row items-center gap-1.5 mt-3 mb-1">
            <Ionicons name="time-outline" size={14} color={COLORS.outline} />
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
              Hết hạn sau{' '}
              <AppText variant="label-sm" color={COLORS.primary} className="text-[12px] font-bold">
                {countdownLabel}
              </AppText>
            </AppText>
          </View>

          <AppText
            variant="label-sm"
            color={COLORS.onSurfaceVariant}
            className="text-[12px] text-center leading-[18px] max-w-[270px] mt-1">
            Nhập mã này trên màn hình cảm ứng trạm tủ hoặc bấm nút mở tủ từ xa bên dưới
          </AppText>
        </View>

        {/* Thông tin vị trí ngăn tủ */}
        <View
          className="bg-white rounded-xl p-4 border border-surface-container mb-4"
          style={SHADOW.level1}>
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-xl bg-primary-fixed items-center justify-center mr-3">
              <MaterialCommunityIcons name="locker" size={22} color={COLORS.primary} />
            </View>
            <View className="flex-1">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[10px] tracking-wider uppercase font-semibold">
                VỊ TRÍ NGĂN TỦ
              </AppText>
              <AppText variant="label-md" color={COLORS.onSurface} className="text-[15px] font-bold">
                Ngăn {lockerSlot} — {stationName}
              </AppText>
            </View>
          </View>

          <View className="h-[1px] bg-surface-container mb-3" />

          {/* Metadata bưu phẩm */}
          <View className="gap-2.5">
            <View className="flex-row items-center justify-between">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[11px] font-medium">
                Mã vận đơn
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurface} className="text-[13px] font-bold">
                {trackingNumber}
              </AppText>
            </View>

            <View className="flex-row items-center justify-between">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[11px] font-medium">
                Kích thước ngăn
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurface} className="text-[13px] font-bold">
                Size M
              </AppText>
            </View>

            <View className="flex-row items-center justify-between">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[11px] font-medium">
                Đơn vị giao vận
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurface} className="text-[13px] font-bold">
                Ahazo Logistics
              </AppText>
            </View>

            <View className="flex-row items-center justify-between">
              <AppText variant="label-sm" color={COLORS.outline} className="text-[11px] font-medium">
                Giờ gửi vào tủ
              </AppText>
              <AppText variant="label-sm" color={COLORS.onSurface} className="text-[13px] font-bold">
                Hôm nay, 10:45
              </AppText>
            </View>
          </View>
        </View>

        {/* Trạng thái hiện tại — StatusChip */}
        <View className="flex-row items-center gap-2 mb-6">
          <StatusChip status="ready" size="md" />
          <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[12px]">
            Bưu phẩm đang chờ bạn tại ngăn {lockerSlot}
          </AppText>
        </View>

        {/* Nút hành động chính — OPEN LOCKER */}
        <AppButton
          variant="primary"
          label={isUnlocked ? '✅ Đã Mở Thành Công' : '🔓 Mở Tủ Từ Xa Ngay'}
          disabled={isUnlocked}
          onPress={() => setIsUnlockModalOpen(true)}
        />

        {/* Nút chia sẻ mã OTP */}
        <View className="mt-3">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleShareOtp}
            className="flex-row items-center justify-center gap-2 py-3 rounded-xl border border-surface-container-high">
            <Ionicons name="share-outline" size={18} color={COLORS.onSurfaceVariant} />
            <AppText variant="label-sm" color={COLORS.onSurfaceVariant} className="text-[13px] font-semibold">
              Chia sẻ mã OTP cho người nhận hộ
            </AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal xác nhận mở tủ từ xa */}
      <ConfirmBottomSheet
        visible={isUnlockModalOpen}
        title={`Xác Nhận Mở Ngăn Số ${lockerSlot}?`}
        subtitle={`Bạn đang đứng tại ${stationName}. Nhấn xác nhận để kích hoạt chốt khóa Solenoid mở tự động.`}
        confirmLabel="Mở Chốt Khóa Ngay"
        cancelLabel="Hủy Bỏ"
        onConfirm={handleConfirmUnlock}
        onClose={() => setIsUnlockModalOpen(false)}
      />
    </SafeAreaView>
  );
}
