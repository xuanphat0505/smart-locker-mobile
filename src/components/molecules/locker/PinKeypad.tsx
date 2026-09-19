import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";


interface PinKeypadProps {
  onKeyPress: (key: string) => void;
  onDelete: () => void;
  onClear: () => void;
  disabled?: boolean;
}

// Bàn phím số cảm ứng tích hợp phản hồi rung xúc giác haptic cho việc nhập mã mở tủ
export const PinKeypad: React.FC<PinKeypadProps> = ({
  onKeyPress,
  onDelete,
  onClear,
  disabled = false,
}) => {
  // Xử lý khi bấm phím số kèm rung nhẹ
  const handleNumberPress = (num: string) => {
    if (disabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onKeyPress(num);
  };

  // Xử lý khi bấm phím xóa lùi kèm rung vừa
  const handleDeletePress = () => {
    if (disabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onDelete();
  };

  // Xử lý khi bấm phím xóa trắng toàn bộ
  const handleClearPress = () => {
    if (disabled) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
    onClear();
  };

  const keypadRows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
  ];

  return (
    <View className="w-full px-5 py-2">
      {keypadRows.map((row, rowIndex) => (
        <View key={rowIndex} className="flex-row justify-between mb-3">
          {row.map((num) => (
            <TouchableOpacity
              key={num}
              activeOpacity={0.65}
              disabled={disabled}
              onPress={() => handleNumberPress(num)}
              className={`flex-1 h-14 mx-1.5 rounded-2xl bg-white border border-slate-200/80 items-center justify-center ${
                disabled ? "opacity-40" : ""
              }`}
              style={{ elevation: 1 }}
            >
              <Text className="text-[22px] font-hanken-extrabold text-slate-800">
                {num}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Hàng cuối: Nút Clear, Số 0, Nút Xóa */}
      <View className="flex-row justify-between mb-1">
        <TouchableOpacity
          activeOpacity={0.65}
          disabled={disabled}
          onPress={handleClearPress}
          className={`flex-1 h-14 mx-1.5 rounded-2xl bg-slate-50 border border-slate-200/60 items-center justify-center ${
            disabled ? "opacity-40" : ""
          }`}
        >
          <Text className="text-[14px] font-hanken-bold text-slate-500">
            C
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.65}
          disabled={disabled}
          onPress={() => handleNumberPress("0")}
          className={`flex-1 h-14 mx-1.5 rounded-2xl bg-white border border-slate-200/80 items-center justify-center ${
            disabled ? "opacity-40" : ""
          }`}
          style={{ elevation: 1 }}
        >
          <Text className="text-[22px] font-hanken-extrabold text-slate-800">
            0
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.65}
          disabled={disabled}
          onPress={handleDeletePress}
          className={`flex-1 h-14 mx-1.5 rounded-2xl bg-slate-50 border border-slate-200/60 items-center justify-center ${
            disabled ? "opacity-40" : ""
          }`}
        >
          <Ionicons name="backspace-outline" size={22} color="#475569" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
