import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../atoms/AppText';
import { Avatar } from '../atoms/Avatar';
import { COLORS } from '@/constants/theme';

export interface AppHeaderProps {
  title?: string;
  greeting?: string;
  unreadCount?: number;
  avatarUri?: string;
  userName?: string;
  onNotificationPress?: () => void;
  onAvatarPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Component thanh Header trên cùng hiển thị logo, lời chào, thông báo và avatar sử dụng Tailwind CSS
export function AppHeader({
  title = 'DiyeAsi Locker',
  greeting = 'Xin chào, Bạn 👋',
  unreadCount = 0,
  avatarUri,
  userName = 'User',
  onNotificationPress,
  onAvatarPress,
  className = '',
  style,
}: AppHeaderProps) {
  return (
    <View className={`flex-row items-center justify-between py-2.5 ${className}`} style={style}>
      {/* Cột trái: Tên ứng dụng & Lời chào */}
      <View className="flex-1">
        <View className="flex-row items-center">
          <View className="w-[34px] h-[34px] rounded-[10px] bg-primary items-center justify-center mr-2">
            <Ionicons name="cube" size={18} color={COLORS.onPrimary} />
          </View>
          <AppText variant="headline-md" className="text-[19px] font-extrabold text-on-surface">
            {title}
          </AppText>
        </View>
        <AppText variant="label-md" className="text-[13px] text-on-surface-variant mt-0.5">
          {greeting}
        </AppText>
      </View>

      {/* Cột phải: Chuông thông báo & Avatar */}
      <View className="flex-row items-center gap-3">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onNotificationPress}
          className="w-[40px] h-[40px] rounded-full bg-surface-container-low items-center justify-center relative">
          <Ionicons name="notifications-outline" size={22} color={COLORS.onSurface} />
          {unreadCount > 0 ? (
            <View className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary items-center justify-center px-1 border-[1.5px] border-surface">
              <AppText variant="label-sm" color={COLORS.onPrimary} className="text-[10px] font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </AppText>
            </View>
          ) : null}
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} onPress={onAvatarPress}>
          <Avatar uri={avatarUri} name={userName} size={40} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
