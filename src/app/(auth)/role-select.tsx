import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOW } from '@/constants/theme';

// Màn hình Lựa chọn Loại Tài Khoản tinh gọn và trực quan
export default function RoleSelectScreen() {
  const router = useRouter();

  // Chuyển hướng đến form đăng ký tương ứng
  const handleSelectRole = (role: 'RESIDENT' | 'SHIPPER') => {
    if (role === 'RESIDENT') {
      router.push('/(auth)/register-resident' as any);
    } else {
      router.push('/(auth)/register-shipper' as any);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Nút Quay Lại */}
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface-elevated items-center justify-center mb-6 border border-outline"
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.onBackground} />
        </TouchableOpacity>

        {/* Tiêu đề */}
        <View className="mb-8">
          <Text className="text-[26px] font-hanken-extrabold text-white mb-2">
            Chọn Loại Tài Khoản
          </Text>
          <Text className="text-[14px] font-hanken text-on-surface-variant leading-[20px]">
            Vui lòng chọn loại hình tài khoản bạn muốn đăng ký sử dụng
          </Text>
        </View>

        {/* Thẻ Cư Dân */}
        <TouchableOpacity
          className="bg-surface rounded-xl p-5 border border-outline mb-4 flex-row items-center active:border-primary"
          style={SHADOW.card}
          onPress={() => handleSelectRole('RESIDENT')}
          activeOpacity={0.8}
        >
          <View className="w-12 h-12 items-center justify-center mr-4">
            <Ionicons name="home" size={24} color={COLORS.primary} />
          </View>

          <View className="flex-1 mr-2">
            <View className="flex-row items-center mb-1">
              <Text className="text-[16px] font-hanken-bold text-white mr-2">
                Cư Dân Chung Cư
              </Text>
              <View className="bg-primary/20 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-geist-semibold text-primary">
                  NHẬN HÀNG
                </Text>
              </View>
            </View>
            <Text className="text-[13px] font-hanken text-on-surface-variant leading-[18px]">
              Nhận bưu phẩm an toàn 24/7 qua tủ locker tại tòa nhà
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color={COLORS.onSurfaceSubtle} />
        </TouchableOpacity>

        {/* Thẻ Shipper */}
        <TouchableOpacity
          className="bg-surface rounded-xl p-5 border border-outline mb-8 flex-row items-center active:border-success"
          style={SHADOW.card}
          onPress={() => handleSelectRole('SHIPPER')}
          activeOpacity={0.8}
        >
          <View className="w-12 h-12 items-center justify-center mr-4">
            <Ionicons name="bicycle" size={24} color={COLORS.success} />
          </View>

          <View className="flex-1 mr-2">
            <View className="flex-row items-center mb-1">
              <Text className="text-[16px] font-hanken-bold text-white mr-2">
                Tài Xế Giao Hàng
              </Text>
              <View className="bg-success/20 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-geist-semibold text-success">
                  GIAO HÀNG
                </Text>
              </View>
            </View>
            <Text className="text-[13px] font-hanken text-on-surface-variant leading-[18px]">
              Gửi bưu kiện vào tủ locker nhanh chóng không cần chờ đợi
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color={COLORS.onSurfaceSubtle} />
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
