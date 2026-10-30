import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { safeImpact } from "@/utils/haptics";
import { COLORS, SHADOW } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface GlowButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

// Nút bấm phát sáng thương hiệu hỗ trợ nhiều biến thể và phản hồi xúc giác
export const GlowButton: React.FC<GlowButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = true,
  className = '',
  style,
  textStyle,
}) => {
  // Xử lý sự kiện bấm kèm phản hồi rung nhẹ
  const handlePress = () => {
    if (disabled || loading) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isPrimary = variant === 'primary';
  const isDark = variant === 'dark';
  const isSolid = isPrimary || isDark;
  const isPill = className.includes('rounded-full');
  const radiusClass = isPill ? 'rounded-full' : 'rounded-xl';

  // Lớp kích thước chiều cao và khoảng cách
  const sizeClasses = {
    sm: 'py-2 px-3.5 min-h-[38px]',
    md: 'py-3.5 px-5 min-h-[52px]',
    lg: 'py-4.5 px-6 min-h-[60px]',
  }[size];

  // Lớp kích thước văn bản
  const textSizeClasses = {
    sm: 'text-[13px]',
    md: 'text-[15px]',
    lg: 'text-[16px]',
  }[size];

  // Lớp biến thể giao diện
  const variantClasses = {
    secondary: 'bg-white border border-slate-200',
    outline: 'bg-transparent border-[1.5px] border-primary',
    ghost: 'bg-transparent',
    danger: 'bg-red-50 border border-error/30',
  }[variant as 'secondary' | 'outline' | 'ghost' | 'danger'] || '';

  // Lớp màu chữ theo biến thể
  const textVariantClasses = {
    secondary: 'text-slate-800',
    outline: 'text-primary',
    ghost: 'text-slate-600',
    danger: 'text-error',
  }[variant as 'secondary' | 'outline' | 'ghost' | 'danger'] || 'text-slate-900';

  const isInactive = disabled && !loading;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      disabled={disabled || loading}
      className={`${radiusClass} overflow-hidden ${fullWidth ? 'w-full' : ''} ${isInactive ? 'opacity-50' : ''} ${className}`}
      style={[
        isPrimary && !isInactive && SHADOW.tactile,
        isDark && !isInactive && SHADOW.darkCard,
        style,
      ]}
    >
      {isSolid ? (
        <View
          className={`${radiusClass} items-center justify-center ${
            isInactive
              ? 'bg-slate-200 border border-slate-300'
              : isDark
                ? 'bg-[#111315] border border-[#272A30]'
                : 'bg-primary'
          } ${sizeClasses}`}
        >
          {loading ? (
            <View className="flex-row items-center justify-center">
              <ActivityIndicator color={COLORS.onPrimary} size="small" style={{ marginRight: 8 }} />
              <Text
                className={`text-white font-hanken-extrabold tracking-[0.3px] ${textSizeClasses}`}
                style={textStyle}
              >
                {title}
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center justify-center">
              {icon && <View className="mr-2">{icon}</View>}
              <Text
                className={`text-white font-hanken-extrabold tracking-[0.3px] ${textSizeClasses}`}
                style={textStyle}
              >
                {title}
              </Text>
              {rightIcon && <View className="ml-2">{rightIcon}</View>}
            </View>
          )}
        </View>
      ) : (
        <View className={`${radiusClass} items-center justify-center border border-slate-200 ${sizeClasses} ${variantClasses}`}>
          {loading ? (
            <View className="flex-row items-center justify-center">
              <ActivityIndicator
                color={variant === 'outline' ? COLORS.primary : '#FFFFFF'}
                size="small"
                style={{ marginRight: 8 }}
              />
              <Text
                className={`font-hanken-bold tracking-[0.2px] ${textSizeClasses} ${textVariantClasses}`}
                style={textStyle}
              >
                {title}
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center justify-center">
              {icon && <View className="mr-2">{icon}</View>}
              <Text
                className={`font-hanken-bold tracking-[0.2px] ${textSizeClasses} ${textVariantClasses}`}
                style={textStyle}
              >
                {title}
              </Text>
              {rightIcon && <View className="ml-2">{rightIcon}</View>}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};
