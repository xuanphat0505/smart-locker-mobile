import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSwipeDownModal } from "@/hooks/ui/useSwipeDownModal";
import { useKeyboardHeight } from "@/hooks/ui/useKeyboardHeight";
import { COLORS } from "@/constants/theme";

export interface BottomSheetModalChildrenProps {
  dismiss: () => void;
}

export interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  tag?: string;
  tagClassName?: string;
  titleAlign?: "left" | "center";
  titleClassName?: string;
  subtitleClassName?: string;
  showCloseButton?: boolean;
  headerRight?: React.ReactNode;
  header?:
    | React.ReactNode
    | ((props: BottomSheetModalChildrenProps) => React.ReactNode);
  maxHeightClass?: string;
  minBottomPadding?: number;
  containerClassName?: string;
  avoidKeyboard?: boolean;
  children?:
    | React.ReactNode
    | ((props: BottomSheetModalChildrenProps) => React.ReactNode);
}

// Khung hộp thoại đáy màn hình hỗ trợ cử chỉ vuốt kéo xuống và đồng bộ lớp phủ mờ
export function BottomSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  tag,
  tagClassName = "text-primary",
  titleAlign = "left",
  titleClassName = "",
  subtitleClassName = "",
  showCloseButton,
  headerRight,
  header,
  maxHeightClass = "",
  minBottomPadding = 24,
  containerClassName = "",
  avoidKeyboard = false,
  children,
}: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();
  const { translateY, backdropOpacity, handleDismiss, panHandlers } =
    useSwipeDownModal({ visible, onClose });
  // Chỉ theo dõi bàn phím khi hộp thoại có ô nhập liệu và đang hiển thị
  const keyboardHeight = useKeyboardHeight(avoidKeyboard && visible);

  const shouldShowClose = showCloseButton ?? (titleAlign !== "center");

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View className="flex-1 justify-end">
        {/* Lớp nền mờ đồng bộ độ mờ theo khoảng cách kéo */}
        <Animated.View
          style={{ opacity: backdropOpacity }}
          className="absolute inset-0 bg-black"
          pointerEvents="none"
        />

        {/* Vùng bấm ra ngoài để đóng hộp thoại */}
        <Pressable className="flex-1" onPress={handleDismiss} />

        {/* Khung nội dung hộp thoại hỗ trợ dịch chuyển theo cử chỉ vuốt */}
        <Animated.View
          style={[
            { transform: [{ translateY }] },
            // Có bàn phím thì chân hộp thoại đặt sát mép trên bàn phím, bàn phím đã phủ vùng thanh điều hướng
            {
              paddingBottom:
                keyboardHeight > 0
                  ? keyboardHeight + 12
                  : Math.max(insets.bottom, minBottomPadding),
            },
          ]}
          className={`bg-white rounded-t-[28px] border-t border-slate-100 px-5 pt-3 ${maxHeightClass} ${containerClassName}`.trim()}
        >
          {/* Vùng thanh gạt hỗ trợ cử chỉ vuốt kéo xuống để đóng */}
          <View
            {...panHandlers}
            className="w-full py-2.5 items-center justify-center -mt-1 mb-2"
          >
            <View className="w-12 h-1 bg-slate-200 rounded-full" />
          </View>

          {/* Tiêu đề tùy biến hoặc tiêu đề mặc định */}
          {typeof header === "function" ? (
            header({ dismiss: handleDismiss })
          ) : header ? (
            header
          ) : title ? (
            titleAlign === "center" ? (
              <Text
                className={`text-[18px] font-hanken-extrabold text-slate-900 text-center mb-4 ${titleClassName}`.trim()}
              >
                {title}
              </Text>
            ) : (
              <View className="flex-row items-start justify-between mb-4">
                <View className="flex-1 mr-3">
                  {tag ? (
                    <Text className={`text-[11px] font-geist-bold uppercase tracking-wider mb-0.5 ${tagClassName}`}>
                      {tag}
                    </Text>
                  ) : null}
                  <Text
                    className={`text-[18px] font-hanken-extrabold text-slate-900 ${titleClassName}`.trim()}
                  >
                    {title}
                  </Text>
                  {subtitle ? (
                    <Text
                      className={`text-[12px] font-geist text-slate-500 mt-0.5 ${subtitleClassName}`.trim()}
                    >
                      {subtitle}
                    </Text>
                  ) : null}
                </View>

                {headerRight ? (
                  headerRight
                ) : shouldShowClose ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleDismiss}
                    className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200 mt-0.5"
                  >
                    <Ionicons name="close" size={16} color={COLORS.accent} />
                  </TouchableOpacity>
                ) : null}
              </View>
            )
          ) : null}

          {/* Nội dung bên trong hộp thoại */}
          {typeof children === "function"
            ? children({ dismiss: handleDismiss })
            : children}
        </Animated.View>
      </View>
    </Modal>
  );
}
