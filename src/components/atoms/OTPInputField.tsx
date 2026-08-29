import React, { useRef, useState, useEffect } from "react";
import {
  View,
  TextInput,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from "react-native";
import * as Haptics from "expo-haptics";
import { COLORS, SHADOW } from "@/constants/theme";

interface OTPInputFieldProps {
  length?: number;
  value?: string;
  onChangeOTP: (code: string) => void;
  onComplete?: (code: string) => void;
  autoFocus?: boolean;
  className?: string;
}

// Cụm 6 ô nhập mã OTP tách rời có hiệu ứng phát sáng viền cam
export const OTPInputField: React.FC<OTPInputFieldProps> = ({
  length = 6,
  value = "",
  onChangeOTP,
  onComplete,
  autoFocus = true,
  className = "",
}) => {
  const [digits, setDigits] = useState<string[]>(Array(length).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const inputsRef = useRef<(TextInput | null)[]>([]);

  // Đồng bộ giá trị từ ngoài truyền vào nếu có
  useEffect(() => {
    if (value) {
      const arr = value.split("").slice(0, length);
      while (arr.length < length) arr.push("");
      setDigits(arr);
    }
  }, [value, length]);

  // Xử lý khi thay đổi ký tự trong từng ô
  const handleChangeText = (text: string, index: number) => {
    // Trường hợp dán chuỗi OTP dài
    if (text.length > 1) {
      const cleanText = text.replace(/[^0-9]/g, "").slice(0, length);
      const newDigits = cleanText.split("");
      while (newDigits.length < length) newDigits.push("");
      setDigits(newDigits);
      const fullCode = newDigits.join("");
      onChangeOTP(fullCode);
      if (fullCode.length === length && onComplete) {
        onComplete(fullCode);
      }
      const nextFocus = Math.min(cleanText.length, length - 1);
      inputsRef.current[nextFocus]?.focus();
      return;
    }

    const cleanChar = text.replace(/[^0-9]/g, "");
    const newDigits = [...digits];
    newDigits[index] = cleanChar;
    setDigits(newDigits);

    const fullCode = newDigits.join("");
    onChangeOTP(fullCode);

    if (cleanChar) {
      try {
        Haptics.selectionAsync();
      } catch {}
      // Tự động chuyển con trỏ sang ô tiếp theo
      if (index < length - 1) {
        inputsRef.current[index + 1]?.focus();
      } else if (fullCode.length === length && onComplete) {
        onComplete(fullCode);
      }
    }
  };

  // Xử lý phím xóa lùi Backspace
  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number,
  ) => {
    if (e.nativeEvent.key === "Backspace") {
      if (!digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        setDigits(newDigits);
        onChangeOTP(newDigits.join(""));
      }
    }
  };

  return (
    <View
      className={`flex-row justify-between items-center w-full py-3 ${className}`}
    >
      {Array.from({ length }).map((_, index) => {
        const isFocused = focusedIndex === index;
        const hasValue = !!digits[index];

        return (
          <View
            key={index}
            className={`w-12 h-14 rounded-md bg-surface-elevated border-[1.5px] border-outline justify-center items-center ${
              isFocused ? "border-primary bg-[#1E212A]" : ""
            } ${hasValue ? "border-primary/40" : ""}`}
            style={isFocused ? SHADOW.glowOrange : undefined}
          >
            <TextInput
              ref={(ref) => {
                inputsRef.current[index] = ref;
              }}
              className="text-[22px] font-geist-semibold text-white text-center w-full h-full"
              keyboardType="number-pad"
              maxLength={index === 0 ? length : 1}
              value={digits[index]}
              onChangeText={(text) => handleChangeText(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(-1)}
              autoFocus={autoFocus && index === 0}
              selectTextOnFocus
              cursorColor={COLORS.primary}
            />
          </View>
        );
      })}
    </View>
  );
};
