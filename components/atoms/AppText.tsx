import React from 'react';
import { Text, TextStyle } from 'react-native';

export type TypographyVariant =
  | 'display-lg'
  | 'headline-lg'
  | 'headline-lg-mobile'
  | 'headline-md'
  | 'body-lg'
  | 'body-md'
  | 'label-md'
  | 'label-sm';

export interface AppTextProps {
  variant?: TypographyVariant;
  color?: string;
  uppercase?: boolean;
  className?: string;
  children: React.ReactNode;
  numberOfLines?: number;
  style?: TextStyle | TextStyle[];
}

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
  'display-lg': 'font-hanken-extrabold text-[40px] leading-[48px] tracking-[-0.8px]',
  'headline-lg': 'font-hanken-bold text-[26px] leading-[34px] tracking-[-0.3px]',
  'headline-lg-mobile': 'font-hanken-bold text-[24px] leading-[30px]',
  'headline-md': 'font-hanken-bold text-[20px] leading-[26px]',
  'body-lg': 'font-hanken text-[16px] leading-[24px]',
  'body-md': 'font-hanken text-[14px] leading-[20px]',
  'label-md': 'font-geist text-[14px] leading-[20px] tracking-[0.2px]',
  'label-sm': 'font-geist-semibold text-[11px] leading-[15px] tracking-[0.3px]',
};

// Component hiển thị văn bản theo hệ thống typography Kinetic Flow sử dụng Tailwind CSS
export function AppText({
  variant = 'body-md',
  color,
  uppercase = false,
  className = '',
  children,
  numberOfLines,
  style,
}: AppTextProps) {
  const variantClass = VARIANT_CLASSES[variant];
  const colorClass = color ? '' : 'text-on-surface';
  const uppercaseClass = uppercase ? 'uppercase' : '';

  return (
    <Text
      numberOfLines={numberOfLines}
      className={`${variantClass} ${colorClass} ${uppercaseClass} ${className}`}
      style={[color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}
