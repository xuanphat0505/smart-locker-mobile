import React from 'react';
import { View, Text, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlowButton } from '@/components/atoms';
import { COLORS, SHADOW } from '@/constants/theme';

interface RegisterSuccessModalProps {
  visible: boolean;
  title?: string;
  description: React.ReactNode;
  onGoToLogin: () => void;
}

// Modal thông báo đăng ký tài khoản thành công kèm nút chuyển về đăng nhập
export const RegisterSuccessModal: React.FC<RegisterSuccessModalProps> = ({
  visible,
  title = 'Đăng Ký Thành Công!',
  description,
  onGoToLogin,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onGoToLogin}
    >
      <View className="flex-1 bg-black/80 justify-center items-center p-6">
        <View
          className="w-full bg-surface rounded-xl p-6 items-center border border-success/40"
          style={SHADOW.glowSuccess}
        >
          <View className="w-16 h-16 rounded-full bg-success/15 items-center justify-center mb-3.5 border border-success/40">
            <Ionicons name="checkmark-sharp" size={32} color={COLORS.success} />
          </View>

          <Text className="text-[20px] font-hanken-extrabold text-white text-center mb-1">
            {title}
          </Text>

          <Text className="text-[13px] font-hanken text-on-surface-variant text-center leading-[20px] mb-5">
            {description}
          </Text>

          <View className="w-full">
            <GlowButton
              title="ĐẾN TRANG ĐĂNG NHẬP"
              rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
              onPress={onGoToLogin}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
