import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export interface SelectOption {
  id: string;
  name: string;
}

interface SelectPickerFieldProps {
  label: string;
  leftIcon: keyof typeof Ionicons.glyphMap;
  modalTitle: string;
  options: SelectOption[];
  selectedValue: SelectOption;
  onSelect: (option: SelectOption) => void;
  accentColor?: 'primary' | 'success';
}

// Trường chọn tùy chọn dạng Dropdown kèm Modal danh sách lựa chọn
export const SelectPickerField: React.FC<SelectPickerFieldProps> = ({
  label,
  leftIcon,
  modalTitle,
  options,
  selectedValue,
  onSelect,
  accentColor = 'primary',
}) => {
  const [showModal, setShowModal] = useState(false);
  const isPrimary = accentColor === 'primary';
  const iconColor = isPrimary ? COLORS.primary : COLORS.success;
  const activeTextColor = isPrimary ? 'text-primary font-geist-semibold' : 'text-success font-geist-semibold';

  // Xử lý chọn mục và đóng modal
  const handleSelectOption = (item: SelectOption) => {
    onSelect(item);
    setShowModal(false);
  };

  return (
    <View className="mb-4">
      {!!label && (
        <Text className="text-[13px] font-geist text-on-surface-variant mb-1.5">
          {label}
        </Text>
      )}

      <TouchableOpacity
        className="flex-row items-center bg-surface rounded-md border-[1.5px] border-outline px-4 h-[52px]"
        onPress={() => setShowModal(true)}
        activeOpacity={0.7}
      >
        <Ionicons name={leftIcon} size={20} color={iconColor} />
        <Text className="flex-1 text-[14px] font-hanken text-white ml-2.5" numberOfLines={1}>
          {selectedValue.name}
        </Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.onSurfaceSubtle} />
      </TouchableOpacity>

      {/* Modal Danh Sách Lựa Chọn */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black/80 justify-center items-center p-5">
          <View className="w-full bg-surface rounded-xl p-5 border border-outline max-h-[75%]">
            <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-outline">
              <Text className="text-[17px] font-hanken-bold text-white">
                {modalTitle}
              </Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={22} color={COLORS.onBackground} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map((item) => {
                const isSelected = selectedValue.id === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    className={`flex-row items-center py-3 px-3 rounded-md mb-1 ${
                      isSelected ? 'bg-surface-elevated' : ''
                    }`}
                    onPress={() => handleSelectOption(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={leftIcon}
                      size={18}
                      color={isSelected ? iconColor : COLORS.onSurfaceVariant}
                    />
                    <Text
                      className={`flex-1 text-[14px] font-hanken ml-2.5 ${
                        isSelected ? activeTextColor : 'text-on-surface-variant'
                      }`}
                    >
                      {item.name}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={18} color={iconColor} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};
