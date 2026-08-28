import React from 'react';
import { View, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { COLORS } from '@/constants/theme';

export interface OtpDisplayProps {
  otp: string;
  highlight?: boolean;
  className?: string;
  style?: ViewStyle;
}

// Component hiển thị dãy 6 số OTP mở tủ trên nền trắng viền xám tinh tế sử dụng Tailwind CSS
export function OtpDisplay({
  otp,
  highlight = true,
  className = '',
  style,
}: OtpDisplayProps) {
  const digits = otp.padEnd(6, '-').slice(0, 6).split('');

  return (
    <View className={`flex-row items-center justify-center gap-2 my-2.5 ${className}`} style={style}>
      {digits.map((digit, index) => (
        <View
          key={index}
          className={`w-11 h-[52px] rounded-lg items-center justify-center border bg-white ${
            highlight
              ? 'border-primary/40 shadow-sm'
              : 'border-surface-container-high'
          }`}>
          <AppText
            variant="headline-md"
            color={COLORS.onSurface}
            className="text-[24px] font-bold">
            {digit}
          </AppText>
        </View>
      ))}
    </View>
  );
}
