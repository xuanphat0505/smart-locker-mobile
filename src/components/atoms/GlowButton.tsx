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
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SHADOW } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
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
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onPress();
  };

  const isPrimary = variant === 'primary';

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
    secondary: 'bg-surface-elevated border border-outline',
    outline: 'bg-transparent border-[1.5px] border-primary',
    ghost: 'bg-transparent',
    danger: 'bg-error/15 border border-error/40',
  }[variant as 'secondary' | 'outline' | 'ghost' | 'danger'] || '';

  // Lớp màu chữ theo biến thể
  const textVariantClasses = {
    secondary: 'text-white',
    outline: 'text-primary',
    ghost: 'text-on-surface-variant',
    danger: 'text-error',
  }[variant as 'secondary' | 'outline' | 'ghost' | 'danger'] || 'text-white';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      disabled={disabled || loading}
      className={`rounded-lg overflow-hidden ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-60' : ''} ${className}`}
      style={[isPrimary && !disabled && SHADOW.glowOrange, style]}
    >
      {isPrimary ? (
        <LinearGradient
          colors={disabled ? ['#2A2E37', '#1E2128'] : ['#FF6B00', '#FF8533']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className={`rounded-lg items-center justify-center ${sizeClasses}`}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <View className="flex-row items-center justify-center">
              {icon && <View className="mr-2">{icon}</View>}
              <Text
                className={`text-white font-hanken-bold tracking-[0.2px] ${textSizeClasses}`}
                style={textStyle}
              >
                {title}
              </Text>
              {rightIcon && <View className="ml-2">{rightIcon}</View>}
            </View>
          )}
        </LinearGradient>
      ) : (
        <View className={`rounded-lg items-center justify-center ${sizeClasses} ${variantClasses}`}>
          {loading ? (
            <ActivityIndicator
              color={variant === 'outline' ? COLORS.primary : '#FFFFFF'}
              size="small"
            />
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
