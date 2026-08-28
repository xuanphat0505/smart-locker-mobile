import React, { useState } from 'react';
import {
  View,
  TextInput,
  ViewStyle,
  KeyboardTypeOptions,
} from 'react-native';
import { AppText } from './AppText';
import { COLORS } from '@/constants/theme';

export interface AppInputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  label?: string;
  error?: string;
  className?: string;
  style?: ViewStyle;
}

// Component ô nhập liệu kiểu Filled có viền rõ ràng chống chìm vào nền sử dụng Tailwind CSS
export function AppInput({
  placeholder,
  value,
  onChangeText,
  prefixIcon,
  suffixIcon,
  secureTextEntry,
  keyboardType,
  label,
  error,
  className = '',
  style,
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const borderClass = error
    ? 'border-error bg-surface'
    : isFocused
    ? 'border-primary bg-surface shadow-sm'
    : 'border-surface-container-high bg-white';

  return (
    <View className={`w-full my-1.5 ${className}`} style={style}>
      {label ? (
        <AppText variant="label-sm" className="text-on-surface-variant mb-1.5 font-semibold">
          {label}
        </AppText>
      ) : null}

      <View
        className={`flex-row items-center h-14 rounded-md px-4 border ${borderClass}`}>
        {prefixIcon ? <View className="mr-2.5">{prefixIcon}</View> : null}

        <TextInput
          placeholder={placeholder}
          placeholderTextColor={COLORS.outline}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="flex-1 h-full font-hanken text-[16px] text-on-surface"
        />

        {suffixIcon ? <View className="ml-2.5">{suffixIcon}</View> : null}
      </View>

      {error ? (
        <AppText variant="label-sm" className="text-error mt-1 ml-1 font-semibold">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
