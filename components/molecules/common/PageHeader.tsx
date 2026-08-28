import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/atoms/AppText';
import { COLORS } from '@/constants/theme';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onBack?: () => void;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  variant?: 'surface' | 'transparent';
  alignTitle?: 'center' | 'left';
  className?: string;
  style?: ViewStyle;
}

// Component thanh Header điều hướng đa năng dùng cho cả Tab chính và các màn hình phụ
export function PageHeader({
  title,
  subtitle,
  icon,
  onBack,
  showBack = true,
  rightAction,
  variant = 'surface',
  alignTitle,
  className = '',
  style,
}: PageHeaderProps) {
  const router = useRouter();

  // Xác định kiểu căn lề tiêu đề dựa trên chế độ hiển thị nút quay lại
  const resolvedAlign = alignTitle || (showBack ? 'center' : 'left');

  // Xử lý sự kiện quay lại trang trước đó
  const handlePressBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const bgStyle =
    variant === 'surface'
      ? 'bg-white border-b border-surface-container'
      : 'bg-transparent';

  return (
    <View
      className={`flex-row items-center justify-between px-5 py-3 ${bgStyle} ${className}`}
      style={style}>
      {/* Nút quay lại hoặc Icon huy hiệu chủ đề */}
      {showBack ? (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handlePressBack}
          className="w-[38px] h-[38px] rounded-full items-center justify-center bg-surface-container-low">
          <Ionicons name="arrow-back" size={22} color={COLORS.onSurface} />
        </TouchableOpacity>
      ) : icon ? (
        <View className="w-[38px] h-[38px] rounded-xl bg-primary-fixed items-center justify-center mr-3">
          {icon}
        </View>
      ) : null}

      {/* Tiêu đề trang và phụ đề */}
      <View
        className={`flex-1 ${
          showBack ? 'mx-3' : icon ? 'mr-3' : ''
        } ${resolvedAlign === 'center' ? 'items-center' : 'items-start'}`}>
        <AppText
          variant="headline-md"
          color={COLORS.onSurface}
          numberOfLines={1}
          className="text-[18px] font-bold">
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="label-sm"
            color={COLORS.onSurfaceVariant}
            numberOfLines={1}
            className="text-[12px] mt-0.5">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {/* Nút thao tác bên phải hoặc khoảng trống cân bằng */}
      {rightAction ? (
        <View className="min-w-[38px] items-end justify-center">
          {rightAction}
        </View>
      ) : showBack ? (
        <View className="w-[38px]" />
      ) : null}
    </View>
  );
}
