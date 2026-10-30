import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Animated,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface PinCodeDisplayProps {
  code: string;
  onChangeCode: (code: string) => void;
  maxLength?: number;
  isError?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

// Khung hiển thị các ô ký tự mã PIN 6 số với ô nhập độc lập hỗ trợ chọn từng vị trí và dán mã
export const PinCodeDisplay: React.FC<PinCodeDisplayProps> = ({
  code,
  onChangeCode,
  maxLength = 6,
  isError = false,
  errorMessage = "",
  disabled = false,
  autoFocus = true,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Mảng lưu trữ từng ký tự của từng ô nhập
  const [digits, setDigits] = useState<string[]>(() => {
    const initial = Array(maxLength).fill("");
    for (let i = 0; i < Math.min(code.length, maxLength); i++) {
      initial[i] = code[i];
    }
    return initial;
  });

  // Tự động tiêu điểm vào ô đầu tiên khi mở màn hình
  useEffect(() => {
    if (autoFocus && !disabled) {
      const timer = setTimeout(() => {
        const firstEmptyIndex = digits.findIndex((d) => d === "");
        const targetIndex = firstEmptyIndex === -1 ? 0 : firstEmptyIndex;
        inputRefs.current[targetIndex]?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [autoFocus, disabled]);

  // Đồng bộ mã từ bên ngoài khi có thay đổi như chọn bưu kiện gợi ý hoặc dán mã
  useEffect(() => {
    const currentJoined = digits.join("");
    if (code !== currentJoined) {
      const newDigits = Array(maxLength).fill("");
      for (let i = 0; i < Math.min(code.length, maxLength); i++) {
        newDigits[i] = code[i];
      }
      setDigits(newDigits);
    }
  }, [code, maxLength]);

  // Kích hoạt chuỗi hoạt ảnh rung lắc sang hai bên khi phát hiện lỗi nhập mã
  useEffect(() => {
    if (isError) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  }, [isError, shakeAnim]);

  // Xử lý thay đổi ký tự tại từng ô nhập liệu độc lập
  const handleDigitChange = (text: string, index: number) => {
    const clean = text.replace(/\D/g, "");

    // Trường hợp dán chuỗi nhiều ký tự hoặc hệ điều hành tự động điền mã xác thực
    if (clean.length > 1) {
      const newDigits = Array(maxLength).fill("");
      for (let i = 0; i < Math.min(clean.length, maxLength); i++) {
        newDigits[i] = clean[i];
      }
      setDigits(newDigits);
      onChangeCode(newDigits.join(""));
      const targetFocus = Math.min(clean.length, maxLength - 1);
      inputRefs.current[targetFocus]?.focus();
      return;
    }

    // Trường hợp nhập hoặc ghi đè một ký tự số tại ô hiện tại
    const char = clean.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);
    onChangeCode(newDigits.join(""));

    // Tự động chuyển tiêu điểm sang ô tiếp theo sau khi điền số
    if (char && index < maxLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Xử lý phím xóa lùi vật lý để điều hướng giữa các ô nhập
  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace") {
      // Nếu ô hiện tại đã trống và có ô phía trước thì lùi về xóa ô phía trước
      if (!digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        setDigits(newDigits);
        onChangeCode(newDigits.join(""));
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View className="w-full items-center my-3">
      {/* 6 ô nhập mã PIN độc lập hỗ trợ chọn trực tiếp từng ô */}
      <Animated.View
        className="flex-row justify-center gap-2.5 px-2"
        style={{ transform: [{ translateX: shakeAnim }] }}
      >
        {digits.map((digit, index) => {
          const isFilled = digit !== "";
          const isCurrent = focusedIndex === index && !disabled;

          let cellBorder = "border-slate-200";
          let cellBg = "bg-white";

          if (isError) {
            cellBorder = "border-rose-400";
            cellBg = "bg-rose-50/40";
          } else if (isCurrent) {
            cellBorder = "border-primary";
            cellBg = "bg-slate-100/20";
          } else if (isFilled) {
            cellBorder = "border-slate-300";
            cellBg = "bg-slate-50/60";
          }

          return (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(text) => handleDigitChange(text, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() =>
                setFocusedIndex((prev) => (prev === index ? null : prev))
              }
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              selectTextOnFocus
              editable={!disabled}
              className={`w-12 h-14 rounded-2xl border-2 text-center text-[24px] font-geist-bold ${cellBorder} ${cellBg} ${
                isError ? "text-rose-600" : "text-slate-900"
              }`}
              style={{ minHeight: 56, fontVariant: ["tabular-nums"] }}
            />
          );
        })}
      </Animated.View>


      {/* Thông báo lỗi khi mã PIN không chính xác */}
      {isError && errorMessage ? (
        <View className="flex-row items-center mt-2.5 bg-rose-50 px-3.5 py-1.5 rounded-full border border-rose-100">
          <Ionicons name="alert-circle" size={14} color={COLORS.error} />
          <Text className="text-[12px] font-hanken-bold text-rose-600 ml-1.5">
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
};
