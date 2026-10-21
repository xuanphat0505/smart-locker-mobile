import React, { useRef, useState, useEffect } from "react";
import { View, TextInput, Text, Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import { SHADOW } from "@/constants/theme";

interface OTPInputFieldProps {
  length?: number;
  value?: string;
  onChangeOTP: (code: string) => void;
  onComplete?: (code: string) => void;
  autoFocus?: boolean;
  className?: string;
}

// Cụm ô nhập mã OTP sử dụng kiến trúc Single Hidden Input chống xung đột con trỏ
export const OTPInputField: React.FC<OTPInputFieldProps> = ({
  length = 6,
  value = "",
  onChangeOTP,
  onComplete,
  autoFocus = false,
  className = "",
}) => {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

  // Hiệu ứng nhấp nháy con trỏ tại ô đang chờ nhập số
  useEffect(() => {
    if (!isFocused) return;
    const interval = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, 500);
    return () => clearInterval(interval);
  }, [isFocused]);

  // Xử lý thay đổi ký tự và tự động hoàn thành khi nhập đủ số
  const handleChangeText = (text: string) => {
    const cleanCode = text.replace(/[^0-9]/g, "").slice(0, length);
    onChangeOTP(cleanCode);

    try {
      Haptics.selectionAsync();
    } catch {}

    if (cleanCode.length === length && onComplete) {
      onComplete(cleanCode);
    }
  };

  // Kích hoạt bàn phím khi chạm vào cụm ô mã xác thực
  const handleContainerPress = () => {
    inputRef.current?.focus();
  };

  return (
    <Pressable
      onPress={handleContainerPress}
      className={`relative flex-row justify-between items-center w-full py-3 ${className}`}
    >
      {/* TextInput ẩn tiếp nhận ký tự bàn phím và tự động điền SMS */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChangeText}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
        }}
        caretHidden
      />

      {/* Danh sách các ô hiển thị ký tự mã xác thực */}
      {Array.from({ length }).map((_, index) => {
        const char = value[index] || "";
        const isCurrent =
          isFocused &&
          (index === value.length ||
            (index === length - 1 && value.length === length));
        const hasValue = !!char;

        return (
          <View
            key={index}
            className={`w-12 h-14 rounded-xl bg-white border justify-center items-center ${
              isCurrent
                ? "border-primary bg-slate-100/40"
                : hasValue
                  ? "border-slate-400 bg-white"
                  : "border-slate-200 bg-white"
            }`}
            style={isCurrent ? SHADOW.tactile : undefined}
          >
            <Text className="text-[22px] font-geist-semibold text-slate-900 text-center">
              {char}
            </Text>
            {isCurrent && !char && cursorVisible && (
              <View className="w-[2px] h-6 bg-primary absolute" />
            )}
          </View>
        );
      })}
    </Pressable>
  );
};

