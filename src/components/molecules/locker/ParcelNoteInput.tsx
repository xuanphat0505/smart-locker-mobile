import React from "react";
import { View, Text, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { PARCEL_NOTE_MAX_LENGTH } from "@/constants/parcel";

interface ParcelNoteInputProps {
  value: string;
  onChangeText: (text: string) => void;
  className?: string;
}

// Ô nhập ghi chú tùy chọn của tài xế cho kiện hàng, kèm bộ đếm ký tự để không vượt giới hạn server
export const ParcelNoteInput: React.FC<ParcelNoteInputProps> = ({
  value,
  onChangeText,
  className = "",
}) => (
  <View className={className}>
    <View className="flex-row items-center justify-between mb-1.5">
      <Text className="text-[13px] font-hanken text-on-surface-variant">
        Note (optional)
      </Text>
      <Text className="text-[11px] font-geist text-on-surface-variant">
        {value.length}/{PARCEL_NOTE_MAX_LENGTH}
      </Text>
    </View>
    <View className="flex-row items-start bg-surface-elevated rounded-md px-3 py-2.5 border border-outline">
      <Ionicons name="create-outline" size={18} color={COLORS.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="e.g. Fragile, handle with care..."
        placeholderTextColor={COLORS.onSurfaceSubtle}
        multiline
        maxLength={PARCEL_NOTE_MAX_LENGTH}
        textAlignVertical="top"
        className="flex-1 text-[13px] font-geist-semibold text-on-surface ml-2 py-0 min-h-[56px]"
      />
    </View>
  </View>
);
