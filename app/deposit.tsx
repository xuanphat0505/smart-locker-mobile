import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { AppInput } from '@/components/atoms/AppInput';
import { AppButton } from '@/components/atoms/AppButton';
import { SlotSizeSelector, SlotSize } from '@/components/molecules/SlotSizeSelector';
import { COLORS, RADIUS, SHADOW } from '@/constants/theme';

type DepositStep = 'step-barcode' | 'step-station' | 'step-size' | 'step-unlock' | 'step-success';

// Màn hình quy trình gửi hàng từng bước (Deposit Wizard) dành cho Shipper với typography tối ưu
export default function DepositWizardScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<DepositStep>('step-barcode');

  // Dữ liệu đơn gửi hàng
  const [trackingNumber, setTrackingNumber] = useState('#VN-99823');
  const [receiverPhone, setReceiverPhone] = useState('0987 654 321');
  const [selectedStation, setSelectedStation] = useState('Trạm Sảnh A (Green Park)');
  const [selectedSize, setSelectedSize] = useState<SlotSize>('M');
  const [assignedSlot, setAssignedSlot] = useState('04');

  // Xử lý chuyển sang bước cấp ngăn và mở khóa
  const handleAssignSlot = () => {
    setAssignedSlot(selectedSize === 'S' ? '02' : selectedSize === 'M' ? '04' : '06');
    setCurrentStep('step-unlock');
  };

  // Xử lý hoàn tất quy trình gửi sau khi cảm biến xác nhận
  const handleCompleteDeposit = () => {
    setCurrentStep('step-success');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header điều hướng */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={COLORS.onSurface} />
        </TouchableOpacity>

        <AppText variant="headline-md" color={COLORS.onSurface} className="text-[18px] font-bold">
          {currentStep === 'step-success' ? 'Gửi Thành Công' : 'Quy Trình Gửi Hàng'}
        </AppText>

        <View style={styles.placeholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* BƯỚC 1: Quét hoặc nhập mã vận đơn & SĐT cư dân */}
        {currentStep === 'step-barcode' && (
          <View>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <AppText variant="label-sm" color={COLORS.onPrimary} className="text-[10px] font-bold">
                  BƯỚC 1 / 3
                </AppText>
              </View>
              <AppText variant="headline-md" color={COLORS.onSurface} className="text-[19px] font-bold mb-1">
                Thông Tin Bưu Phẩm
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Quét mã vạch trên bưu phẩm để tự động trích xuất thông tin người nhận
              </AppText>
            </View>

            <View style={[styles.card, SHADOW.level1]}>
              <AppInput
                label="MÃ VẬN ĐƠN (BARCODE)"
                placeholder="VD: #VN-99823"
                value={trackingNumber}
                onChangeText={setTrackingNumber}
                prefixIcon={<MaterialCommunityIcons name="barcode-scan" size={20} color={COLORS.primary} />}
              />

              <AppInput
                label="SỐ ĐIỆN THOẠI CƯ DÂN (NGƯỜI NHẬN)"
                placeholder="VD: 0987 654 321"
                value={receiverPhone}
                onChangeText={setReceiverPhone}
                keyboardType="phone-pad"
                prefixIcon={<Ionicons name="call-outline" size={20} color={COLORS.primary} />}
              />
            </View>

            <View style={styles.buttonSpacing}>
              <AppButton
                variant="primary"
                label="Tiếp Tục: Chọn Trạm Tủ →"
                onPress={() => setCurrentStep('step-station')}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 2: Quét mã QR hoặc chọn trạm tủ */}
        {currentStep === 'step-station' && (
          <View>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <AppText variant="label-sm" color={COLORS.onPrimary} className="text-[10px] font-bold">
                  BƯỚC 2 / 3
                </AppText>
              </View>
              <AppText variant="headline-md" color={COLORS.onSurface} className="text-[19px] font-bold mb-1">
                Xác Nhận Trạm Tủ
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Quét mã QR dán trên mặt tủ để hệ thống xác định trạm gửi
              </AppText>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedStation('Trạm Sảnh A (Green Park)')}
              style={[
                styles.stationSelectCard,
                selectedStation.includes('Sảnh A') && styles.stationSelected,
              ]}>
              <View style={styles.stationIconBox}>
                <MaterialCommunityIcons name="locker" size={26} color={COLORS.primary} />
              </View>
              <View style={styles.stationInfo}>
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[14px] font-bold">
                  Trạm Sảnh A (Chung Cư Green Park)
                </AppText>
                <AppText variant="label-sm" color={COLORS.success} className="text-[12px] mt-0.5">
                  🟢 Đang kết nối IoT MQTT • 4 ngăn trống
                </AppText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedStation('Trạm Sảnh B (Green Park)')}
              style={[
                styles.stationSelectCard,
                selectedStation.includes('Sảnh B') && styles.stationSelected,
              ]}>
              <View style={styles.stationIconBox}>
                <MaterialCommunityIcons name="locker" size={26} color={COLORS.primary} />
              </View>
              <View style={styles.stationInfo}>
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[14px] font-bold">
                  Trạm Sảnh B (Chung Cư Green Park)
                </AppText>
                <AppText variant="label-sm" color={COLORS.success} className="text-[12px] mt-0.5">
                  🟢 Đang kết nối IoT MQTT • 2 ngăn trống
                </AppText>
              </View>
            </TouchableOpacity>

            <View style={styles.buttonSpacing}>
              <AppButton
                variant="primary"
                label="Tiếp Tục: Chọn Kích Thước Ngăn →"
                onPress={() => setCurrentStep('step-size')}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 3: Chọn kích thước ngăn tủ */}
        {currentStep === 'step-size' && (
          <View>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <AppText variant="label-sm" color={COLORS.onPrimary} className="text-[10px] font-bold">
                  BƯỚC 3 / 3
                </AppText>
              </View>
              <AppText variant="headline-md" color={COLORS.onSurface} className="text-[19px] font-bold mb-1">
                Chọn Cỡ Ngăn Tủ Phù Hợp
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] leading-5">
                Chọn ngăn phù hợp với thể tích bưu phẩm cần gửi
              </AppText>
            </View>

            <SlotSizeSelector
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
            />

            <View style={styles.buttonSpacing}>
              <AppButton
                variant="primary"
                label={`🔓 Mở Ngăn Tủ (Size ${selectedSize}) Ngay`}
                onPress={handleAssignSlot}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 4: Hướng dẫn sau khi chốt Solenoid đã mở */}
        {currentStep === 'step-unlock' && (
          <View style={styles.unlockContainer}>
            <View style={styles.unlockedBox}>
              <View style={styles.unlockIconCircle}>
                <MaterialCommunityIcons name="lock-open-variant" size={42} color={COLORS.onPrimary} />
              </View>
              <AppText variant="display-lg" color={COLORS.primary} className="text-[36px] font-black mb-1">
                NGĂN SỐ {assignedSlot}
              </AppText>
              <AppText variant="headline-md" color={COLORS.onSurface} className="text-[18px] font-bold text-center mb-2">
                Chốt Khóa Đã Tự Động Bật Mở!
              </AppText>
              <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] text-center leading-5 max-w-[300px]">
                Đèn LED chỉ dẫn tại ngăn số {assignedSlot} đang sáng. Vui lòng đặt kiện hàng vào và đóng chặt cửa tủ lại.
              </AppText>
            </View>

            <View style={[styles.sensorStatusCard, SHADOW.level1]}>
              <View style={styles.sensorRow}>
                <View style={styles.greenDot} />
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px]">
                  Cảm biến IR hồng ngoại: Đang chờ nhận hàng
                </AppText>
              </View>
              <View style={styles.sensorRow}>
                <View style={styles.greenDot} />
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px]">
                  Cảm biến Reed cửa: Đang mở
                </AppText>
              </View>
            </View>

            <View style={styles.buttonSpacing}>
              <AppButton
                variant="primary"
                label="✓ Tôi Đã Bỏ Hàng & Đóng Cửa Tủ"
                onPress={handleCompleteDeposit}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 5: Xác nhận gửi hàng thành công & tự sinh mã OTP */}
        {currentStep === 'step-success' && (
          <View style={styles.successContainer}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark-circle" size={72} color={COLORS.success} />
            </View>

            <AppText variant="headline-lg" color={COLORS.onSurface} className="text-[22px] font-bold text-center mb-1">
              Gửi Hàng Hoàn Tất! 🎉
            </AppText>

            <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-[13px] text-center leading-5 mb-4 max-w-[320px]">
              Cảm biến kép đã xác nhận bưu phẩm nằm an toàn trong ngăn số {assignedSlot}. Mã OTP 6 số đã được tự động phát đến số điện thoại {receiverPhone}.
            </AppText>

            <View style={[styles.receiptCard, SHADOW.level1]}>
              <View style={styles.receiptRow}>
                <AppText variant="label-sm" color={COLORS.outline} className="text-[11px]">MÃ VẬN ĐƠN:</AppText>
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px] font-bold">{trackingNumber}</AppText>
              </View>
              <View style={styles.divider} />
              <View style={styles.receiptRow}>
                <AppText variant="label-sm" color={COLORS.outline} className="text-[11px]">NGĂN TỦ:</AppText>
                <AppText variant="label-md" color={COLORS.primary} className="text-[13px] font-bold">Ngăn {assignedSlot} ({selectedStation})</AppText>
              </View>
              <View style={styles.divider} />
              <View style={styles.receiptRow}>
                <AppText variant="label-sm" color={COLORS.outline} className="text-[11px]">THỜI GIAN GỬI:</AppText>
                <AppText variant="label-md" color={COLORS.onSurface} className="text-[13px]">Vừa xong</AppText>
              </View>
            </View>

            <View style={styles.buttonSpacing}>
              <AppButton
                variant="primary"
                label="Tiếp Tục Giao Đơn Tiếp Theo"
                onPress={() => {
                  setTrackingNumber('#VN-99824');
                  setCurrentStep('step-barcode');
                }}
              />
              <View style={{ height: 10 }} />
              <AppButton
                variant="tertiary"
                label="Quay Về Trang Chủ Shipper"
                onPress={() => router.replace('/(shipper)' as any)}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
  },
  placeholder: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 40,
  },
  stepHeader: {
    marginBottom: 14,
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  stationSelectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginVertical: 5,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceContainer,
  },
  stationSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryFixed,
  },
  stationIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stationInfo: {
    flex: 1,
  },
  buttonSpacing: {
    marginTop: 18,
  },
  unlockContainer: {
    alignItems: 'center',
  },
  unlockedBox: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  unlockIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sensorStatusCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  sensorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 8,
  },
  successContainer: {
    alignItems: 'center',
    paddingTop: 12,
  },
  successIconCircle: {
    marginBottom: 8,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainer,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceContainer,
    marginVertical: 10,
  },
});
