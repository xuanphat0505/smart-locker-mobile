import React from 'react';
import {
  View,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../atoms/AppText';
import { AppButton } from '../atoms/AppButton';
import { COLORS, SHADOW } from '@/constants/theme';

export interface ConfirmBottomSheetProps {
  visible: boolean;
  heroIcon?: React.ReactNode;
  title: string;
  subtitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  variant?: 'primary' | 'danger';
}

// Component Modal Bottom Sheet trượt từ đáy màn hình sử dụng Tailwind CSS
export function ConfirmBottomSheet({
  visible,
  heroIcon,
  title,
  subtitle,
  confirmLabel = 'Xác Nhận Mở Tủ',
  cancelLabel = 'Đóng',
  onConfirm,
  onClose,
  variant = 'primary',
}: ConfirmBottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/45 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-surface rounded-t-action-sheet px-6 pb-8 pt-3" style={SHADOW.level2}>
              {/* Drag Handle Bar */}
              <View className="items-center mb-4">
                <View className="w-9 h-1 rounded-full bg-surface-container-highest" />
              </View>

              {/* Hero Icon */}
              <View className="items-center justify-center my-3">
                {heroIcon || (
                  <View className="w-20 h-20 rounded-full bg-primary-fixed items-center justify-center">
                    <MaterialCommunityIcons
                      name="cube-send"
                      size={44}
                      color={variant === 'danger' ? COLORS.error : COLORS.primary}
                    />
                  </View>
                )}
              </View>

              {/* Title & Subtitle */}
              <AppText variant="headline-md" color={COLORS.onSurface} className="text-center mb-2">
                {title}
              </AppText>

              {subtitle ? (
                <AppText variant="body-md" color={COLORS.onSurfaceVariant} className="text-center leading-[22px] mb-5">
                  {subtitle}
                </AppText>
              ) : null}

              {/* Button Stack */}
              <View className="gap-3 mt-2">
                <AppButton
                  variant="primary"
                  label={confirmLabel}
                  onPress={onConfirm}
                />
                <AppButton
                  variant="tertiary"
                  label={cancelLabel}
                  onPress={onClose}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
