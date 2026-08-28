import React from 'react';
import { TouchableOpacity, ActivityIndicator, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';
import { COLORS } from '@/constants/theme';

export interface AppButtonProps {
  variant?: 'primary' | 'secondary' | 'tertiary';
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Component nút bấm tương tác đa biến thể sử dụng Tailwind CSS
export function AppButton({
  variant = 'primary',
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  className = '',
  style,
}: AppButtonProps) {
  const isInteractive = !disabled && !loading;

  // Render nội dung bên trong của nút bấm
  const renderContent = (textColor: string) => (
    <View className="flex-row items-center justify-center">
      {loading ? (
        <ActivityIndicator size="small" color={textColor} className="my-0.5" />
      ) : (
        <>
          {icon ? <View className="mr-2">{icon}</View> : null}
          <AppText
            variant="label-md"
            color={textColor}
            className="font-semibold">
            {label}
          </AppText>
        </>
      )}
    </View>
  );

  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = disabled ? 'opacity-45' : '';

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        disabled={!isInteractive}
        className={`rounded-lg overflow-hidden ${widthClass} ${disabledClass} ${className}`}
        style={style}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryContainer]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="w-full h-14 rounded-lg items-center justify-center px-5">
          {renderContent(COLORS.onPrimary)}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        disabled={!isInteractive}
        className={`rounded-lg overflow-hidden h-14 items-center justify-center px-5 bg-transparent border-[1.5px] border-primary ${widthClass} ${disabledClass} ${className}`}
        style={style}>
        {renderContent(COLORS.primary)}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={!isInteractive}
      className={`rounded-lg overflow-hidden h-12 items-center justify-center px-5 bg-[#E5E5E5] ${widthClass} ${disabledClass} ${className}`}
      style={style}>
      {renderContent(COLORS.onSurface)}
    </TouchableOpacity>
  );
}
