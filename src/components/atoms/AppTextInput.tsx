import React, { useState, forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export interface AppTextInputProps extends TextInputProps {
  label: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  isPassword?: boolean;
}

// Trường nhập liệu chuẩn hỗ trợ forwardRef
export const AppTextInput = forwardRef<TextInput, AppTextInputProps>(
  (
    {
      label,
      leftIcon,
      error,
      isPassword = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(!isPassword);

    // Chuyển đổi trạng thái ẩn hiện mật khẩu
    const togglePasswordVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <View className="mb-4">
        <Text className="text-[13px] font-geist text-on-surface-variant mb-1.5 tracking-[0.2px]">
          {label}
        </Text>
        <View
          className={`flex-row bg-white rounded-xl border px-4 ${
            props.multiline ? 'items-start min-h-[50px] py-1' : 'items-center h-[52px]'
          } ${
            error
              ? 'border-error'
              : isFocused
              ? 'border-primary bg-white'
              : 'border-slate-200'
          }`}
        >
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={20}
              color={isFocused ? COLORS.primary : COLORS.onSurfaceSubtle}
              style={{ marginRight: 10 }}
            />
          )}
          <TextInput
            ref={ref}
            className={`flex-1 font-hanken text-[15px] text-slate-900 ${
              props.multiline ? 'p-0 max-h-[120px]' : 'h-full'
            } ${className}`}
            textAlignVertical={props.multiline ? 'top' : 'center'}
            placeholderTextColor={COLORS.onSurfaceSubtle}
            secureTextEntry={isPassword && !showPassword}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            selectionColor={COLORS.primary}
            {...props}
          />
          {isPassword && (
            <TouchableOpacity
              onPress={togglePasswordVisibility}
              activeOpacity={0.7}
              className="p-1 ml-1"
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.onSurfaceSubtle}
              />
            </TouchableOpacity>
          )}
        </View>
        {!!error && (
          <Text className="text-[11px] font-hanken text-error mt-1 ml-1">
            {error}
          </Text>
        )}
      </View>
    );
  }
);

AppTextInput.displayName = 'AppTextInput';
