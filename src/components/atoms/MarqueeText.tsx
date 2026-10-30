import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import {
  View,
  Text,
  Animated,
  Easing,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";

export interface MarqueeTextRef {
  triggerScroll: () => void;
}

export interface MarqueeTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  className?: string;
  containerStyle?: StyleProp<ViewStyle>;
  containerClassName?: string;
  delay?: number;
  pauseEnd?: number;
  pointerEvents?: "box-none" | "none" | "box-only" | "auto";
}

// Hiển thị văn bản với hiệu ứng tự động cuộn ngang lặp lại mượt mà khi nội dung bị tràn khung chứa
export const MarqueeText = forwardRef<MarqueeTextRef, MarqueeTextProps>(
  (
    {
      text,
      style,
      className,
      containerStyle,
      containerClassName,
      delay = 1500,
      pauseEnd = 1500,
      pointerEvents = "none",
    },
    ref,
  ) => {
    const [containerWidth, setContainerWidth] = useState(0);
    const [textWidth, setTextWidth] = useState(0);

    const translateX = useRef(new Animated.Value(0)).current;
    const loopAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

    // Xác định xem văn bản có bị tràn khỏi chiều rộng khung chứa hay không
    const isOverflow = textWidth > containerWidth && containerWidth > 0;
    const overflowDistance = isOverflow ? textWidth - containerWidth + 14 : 0;

    // Khởi chạy vòng lặp hoạt ảnh tự động cuộn ngang qua lại liên tục
    const startAutoScroll = useCallback(() => {
      if (!isOverflow) return;

      if (loopAnimationRef.current) {
        loopAnimationRef.current.stop();
      }

      translateX.setValue(0);
      const scrollDuration = Math.max(2200, overflowDistance * 36);

      const animation = Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(translateX, {
            toValue: -overflowDistance,
            duration: scrollDuration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(pauseEnd),
          Animated.timing(translateX, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );

      loopAnimationRef.current = animation;
      animation.start();
    }, [isOverflow, overflowDistance, delay, pauseEnd, translateX]);

    // Cho phép kích hoạt hoặc khởi động lại chu kỳ cuộn từ bên ngoài
    const triggerScroll = useCallback(() => {
      if (!isOverflow) return;

      safeImpact(Haptics.ImpactFeedbackStyle.Light);

      startAutoScroll();
    }, [isOverflow, startAutoScroll]);

    // Cung cấp hàm điều khiển cho component cha thông qua ref
    useImperativeHandle(
      ref,
      () => ({
        triggerScroll,
      }),
      [triggerScroll],
    );

    // Đặt lại kích thước đo đạc và dừng hoạt ảnh khi nội dung văn bản thay đổi
    useEffect(() => {
      if (loopAnimationRef.current) {
        loopAnimationRef.current.stop();
      }
      setTextWidth(0);
      translateX.setValue(0);
    }, [text, translateX]);

    // Tự động kích hoạt vòng lặp cuộn ngang ngay khi phát hiện văn bản vượt khung chứa
    useEffect(() => {
      if (isOverflow) {
        startAutoScroll();
      } else {
        if (loopAnimationRef.current) {
          loopAnimationRef.current.stop();
        }
        translateX.setValue(0);
      }

      return () => {
        if (loopAnimationRef.current) {
          loopAnimationRef.current.stop();
        }
      };
    }, [isOverflow, startAutoScroll, translateX]);

    return (
      <View
        collapsable={false}
        pointerEvents={pointerEvents}
        className={containerClassName}
        style={[{ overflow: "hidden", width: "100%" }, containerStyle]}
        onLayout={(e) => {
          const w = Math.floor(e.nativeEvent.layout.width);
          if (w > 0 && w !== containerWidth) {
            setContainerWidth(w);
          }
        }}
      >
        {/* Phần tử ẩn dùng đo chiều rộng thực tế không bị giới hạn của dòng chữ */}
        <View
          style={{
            position: "absolute",
            opacity: 0,
            top: 0,
            left: 0,
            right: -3000,
            flexDirection: "row",
            alignItems: "flex-start",
          }}
          pointerEvents="none"
        >
          <Text
            numberOfLines={1}
            style={[style, { flexShrink: 0 }]}
            className={className}
            onLayout={(e) => {
              const tw = Math.ceil(e.nativeEvent.layout.width);
              if (tw > 0) {
                setTextWidth(tw);
              }
            }}
          >
            {text}
          </Text>
        </View>

        {/* Khung hiển thị nội dung kèm hoạt ảnh trượt qua lại tự động */}
        {isOverflow ? (
          <Animated.View
            style={{
              flexDirection: "row",
              width: textWidth + 14,
              transform: [{ translateX }],
            }}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="clip"
              style={style}
              className={className}
            >
              {text}
            </Text>
          </Animated.View>
        ) : (
          <Text
            numberOfLines={1}
            style={style}
            className={className}
          >
            {text}
          </Text>
        )}
      </View>
    );
  },
);

MarqueeText.displayName = "MarqueeText";
