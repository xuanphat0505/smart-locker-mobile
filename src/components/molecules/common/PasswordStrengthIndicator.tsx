import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { evaluatePassword } from '@/utils/password';
import { COLORS } from '@/constants/theme';

interface PasswordStrengthIndicatorProps {
  password: string;
  confirmPassword?: string;
  showMatchingStatus?: boolean;
  className?: string;
}

// Thước đo độ mạnh mật khẩu trực quan kèm danh sách điều kiện bảo mật
export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  confirmPassword = '',
  showMatchingStatus = true,
  className = '',
}) => {
  const evaluation = evaluatePassword(password, confirmPassword);

  // Quản lý giá trị chiều rộng thanh đo độ mạnh bằng animation mượt mà
  const animatedWidth = useSharedValue(evaluation.percent);

  // Tự động cập nhật phần trăm thanh đo khi mật khẩu thay đổi
  useEffect(() => {
    animatedWidth.value = withTiming(evaluation.percent, {
      duration: 300,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [evaluation.percent, animatedWidth]);

  // Style động áp dụng màu sắc và chiều rộng thanh đo
  const animatedBarStyle = useAnimatedStyle(() => {
    return {
      width: `${animatedWidth.value}%`,
      backgroundColor: evaluation.strengthColor,
    };
  }, [evaluation.strengthColor]);

  if (!password) return null;

  return (
    <View className={`bg-surface rounded-lg p-3.5 border border-outline ${className}`}>
      {/* Tiêu đề thanh đo độ mạnh */}
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-[12px] font-hanken text-on-surface-variant">
          Độ mạnh mật khẩu:
        </Text>
        <Text
          className="text-[12px] font-geist-bold"
          style={{ color: evaluation.strengthColor }}
        >
          {evaluation.strengthLabel}
        </Text>
      </View>

      {/* Thanh vạch đo độ mạnh trượt mượt mà */}
      <View className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden mb-3 border border-outline/30">
        <Animated.View
          className="h-full rounded-full"
          style={animatedBarStyle}
        />
      </View>

      {/* Danh sách 3 tiêu chí trực quan */}
      <View className="gap-1.5">
        <View className="flex-row items-center">
          <Ionicons
            name={
              evaluation.hasMinLength ? 'checkmark-circle' : 'ellipse-outline'
            }
            size={14}
            color={evaluation.hasMinLength ? COLORS.success : COLORS.onSurfaceSubtle}
          />
          <Text
            className={`text-[12px] font-hanken ml-2 ${
              evaluation.hasMinLength ? 'text-white' : 'text-on-surface-subtle'
            }`}
          >
            Tối thiểu 8 ký tự
          </Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons
            name={
              evaluation.hasUpperAndLower ? 'checkmark-circle' : 'ellipse-outline'
            }
            size={14}
            color={
              evaluation.hasUpperAndLower
                ? COLORS.success
                : COLORS.onSurfaceSubtle
            }
          />
          <Text
            className={`text-[12px] font-hanken ml-2 ${
              evaluation.hasUpperAndLower ? 'text-white' : 'text-on-surface-subtle'
            }`}
          >
            Chứa chữ hoa và chữ thường
          </Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons
            name={
              evaluation.hasNumber ? 'checkmark-circle' : 'ellipse-outline'
            }
            size={14}
            color={evaluation.hasNumber ? COLORS.success : COLORS.onSurfaceSubtle}
          />
          <Text
            className={`text-[12px] font-hanken ml-2 ${
              evaluation.hasNumber ? 'text-white' : 'text-on-surface-subtle'
            }`}
          >
            Chứa ít nhất 1 chữ số
          </Text>
        </View>
      </View>

      {/* Trạng thái xác nhận mật khẩu trùng khớp nếu có */}
      {showMatchingStatus && !!confirmPassword && (
        <View className="flex-row items-center mt-3 pt-2.5 border-t border-outline/30">
          <Ionicons
            name={evaluation.isMatching ? 'checkmark-circle' : 'close-circle'}
            size={14}
            color={evaluation.isMatching ? COLORS.success : COLORS.error}
          />
          <Text
            className={`text-[12px] font-hanken ml-2 ${
              evaluation.isMatching ? 'text-success' : 'text-error'
            }`}
          >
            {evaluation.isMatching
              ? 'Mật khẩu xác nhận trùng khớp'
              : 'Mật khẩu xác nhận chưa trùng khớp'}
          </Text>
        </View>
      )}
    </View>
  );
};
