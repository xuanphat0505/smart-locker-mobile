import React from 'react';
import { View, Image, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';
import { COLORS } from '@/constants/theme';

export interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  className?: string;
  style?: ViewStyle;
}

// Component hiển thị hình ảnh đại diện người dùng hoặc chữ cái viết tắt sử dụng Tailwind CSS
export function Avatar({
  uri,
  name = 'U',
  size = 40,
  className = '',
  style,
}: AvatarProps) {
  // Trích xuất 1 hoặc 2 chữ cái đầu tiên từ tên người dùng
  const getInitials = (text: string) => {
    const parts = text.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return text.substring(0, 2).toUpperCase();
  };

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return (
      <View
        className={`rounded-full overflow-hidden ${className}`}
        style={[containerStyle, style]}>
        <Image
          source={{ uri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#334155', '#1e293b']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={`rounded-full items-center justify-center ${className}`}
      style={[containerStyle, style]}>
      <AppText
        variant="label-sm"
        color={COLORS.onPrimary}
        className="font-bold"
        style={{ fontSize: size * 0.38 }}>
        {getInitials(name)}
      </AppText>
    </LinearGradient>
  );
}
