import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore } from "@/store/useLockerStore";
import { OTPInputField, GlowButton } from "@/components/atoms";
import { COLORS, SHADOW } from "@/constants/theme";

// Màn hình xác thực mã OTP 6 số và mở tủ từ xa dành cho Cư dân nhận hàng
export default function LockerPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    otp?: string;
    locker?: string;
  }>();
  const { verifyOtpAndUnlock } = useLockerStore();

  const [otpCode, setOtpCode] = useState(params.otp || "");
  const lockerCode = params.locker || "04";

  // Xác thực mã OTP và mở khóa tủ
  const handleVerifyAndUnlock = async () => {
    if (otpCode.length < 6) {
      Alert.alert("Chưa đủ 6 số", "Vui lòng nhập đầy đủ mã OTP 6 số để mở tủ.");
      return;
    }

    const result = await verifyOtpAndUnlock(otpCode);
    if (result) {
      router.replace({
        pathname: "/locker/success",
        params: {
          trackingCode: result.trackingCode,
          lockerCode: result.lockerCode,
          otpCode: result.otpCode,
          mode: "RESIDENT",
        },
      });
    } else {
      Alert.alert(
        "Mã OTP không đúng",
        "Vui lòng kiểm tra lại mã OTP nhận qua thông báo.",
      );
    }
  };

  // Chia sẻ mã OTP cho người thân nhận hộ
  const handleShareCode = async () => {
    try {
      await Share.share({
        message: `[Smart Locker] Mã mở tủ nhận bưu phẩm của bạn tại Chung cư Green Park (Ngăn #${lockerCode}) là: ${otpCode || "849201"}. Mã có hiệu lực trong 10 phút.`,
      });
    } catch {}
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề */}
      <View className="flex-row items-center justify-between px-4 pb-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text className="text-[17px] font-hanken-bold text-white">
          Xác Thực Mở Tủ
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {/* Thẻ hiển thị mã OTP và đếm lùi */}
        <View
          className="bg-surface rounded-xl p-6 items-center border-[1.5px] border-primary/40 mb-5"
          style={SHADOW.glowOrange}
        >
          <View className="flex-row items-center bg-primary/15 px-3 py-1.5 rounded-full mb-3">
            <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
            <Text className="text-[11px] font-geist-semibold text-primary tracking-[0.5px]">
              MÃ NHẬN BƯU PHẨM
            </Text>
          </View>

          <Text className="text-[48px] font-hanken-extrabold text-white tracking-[6px] mb-2">
            {params.otp || "849201"}
          </Text>

          <View className="flex-row items-center">
            <Ionicons name="timer-outline" size={16} color={COLORS.primary} />
            <Text className="text-[13px] font-geist text-on-surface-variant ml-1.5">
              Mã hết hạn trong: 09:24
            </Text>
          </View>
        </View>

        {/* Thông tin trạm tủ và ngăn nhận */}
        <View className="bg-surface rounded-lg p-4 border border-outline mb-6">
          <View className="flex-row items-center">
            <Ionicons
              name="business-outline"
              size={18}
              color={COLORS.primary}
            />
            <View className="ml-3 flex-1">
              <Text className="text-[11px] font-hanken text-on-surface-subtle">
                Địa điểm trạm tủ
              </Text>
              <Text className="text-[14px] font-hanken-bold text-white">
                Sảnh Chính — Tòa Tháp A
              </Text>
            </View>
          </View>

          <View className="h-[1px] bg-outline-variant my-3" />

          <View className="flex-row items-center">
            <Ionicons
              name="file-tray-full-outline"
              size={18}
              color={COLORS.primary}
            />
            <View className="ml-3 flex-1">
              <Text className="text-[11px] font-hanken text-on-surface-subtle">
                Vị trí ngăn tủ
              </Text>
              <Text className="text-[14px] font-hanken-bold text-white">
                Ngăn #{lockerCode} (Cỡ Tiêu Chuẩn M)
              </Text>
            </View>
          </View>
        </View>

        {/* Phần nhập 6 số OTP */}
        <View className="bg-surface rounded-xl p-5 border border-outline mb-6">
          <Text className="text-[15px] font-hanken-bold text-white mb-1">
            Nhập 6 Chữ Số Để Mở Khóa Solenoid
          </Text>
          <Text className="text-[12px] font-hanken text-on-surface-variant mb-2.5">
            Hệ thống sẽ tự động kích hoạt chốt khóa điện từ khi mã hợp lệ.
          </Text>

          <OTPInputField
            value={otpCode}
            onChangeOTP={setOtpCode}
            onComplete={handleVerifyAndUnlock}
          />
        </View>

        {/* Các nút hành động */}
        <View className="w-full">
          <GlowButton
            title="XÁC THỰC & MỞ KHÓA TỦ"
            onPress={handleVerifyAndUnlock}
            variant="primary"
            size="lg"
            icon={<Ionicons name="lock-open" size={20} color="#FFFFFF" />}
            className="mb-3"
          />

          <GlowButton
            title="Ủy Quyền Nhận Hộ (Chia Sẻ Mã)"
            onPress={handleShareCode}
            variant="secondary"
            size="md"
            icon={
              <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}
