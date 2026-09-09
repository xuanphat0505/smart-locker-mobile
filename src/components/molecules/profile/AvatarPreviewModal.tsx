import React, { useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  GestureHandlerRootView,
  GestureDetector,
  Gesture,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { DEFAULT_AVATAR_URL } from "@/constants";

interface AvatarPreviewModalProps {
  visible: boolean;
  imageUrl?: string;
  title?: string;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Hộp thoại xem ảnh đại diện toàn màn hình hỗ trợ thu phóng cử chỉ đa nền tảng
export function AvatarPreviewModal({
  visible,
  imageUrl,
  title = "Ảnh đại diện",
  onClose,
}: AvatarPreviewModalProps) {
  const insets = useSafeAreaInsets();

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  // Đưa ảnh về kích thước và vị trí ban đầu
  const resetTransform = () => {
    "worklet";
    scale.value = withSpring(1);
    savedScale.value = 1;
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  };

  useEffect(() => {
    if (visible) {
      scale.value = 1;
      savedScale.value = 1;
      translateX.value = 0;
      translateY.value = 0;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
    }
  }, [visible]);

  // Đóng màn hình xem ảnh kèm phản hồi xúc giác
  const handleClose = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onClose();
  };

  // Cử chỉ chụm xòe hai ngón tay để phóng to và thu nhỏ
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(0.8, savedScale.value * e.scale);
    })
    .onEnd(() => {
      if (scale.value < 1) {
        resetTransform();
      } else if (scale.value > 3.5) {
        scale.value = withSpring(3.5);
        savedScale.value = 3.5;
      } else {
        savedScale.value = scale.value;
      }
    });

  // Cử chỉ kéo rê dịch chuyển khung hình khi đang phóng to
  const panGesture = Gesture.Pan()
    .minPointers(1)
    .onUpdate((e) => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX;
        translateY.value = savedTranslateY.value + e.translationY;
      }
    })
    .onEnd(() => {
      if (scale.value <= 1) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
      }
    });

  // Cử chỉ chạm đúp hai lần liên tiếp để phóng to hoặc thu nhỏ nhanh
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1.2) {
        resetTransform();
      } else {
        scale.value = withSpring(2.5);
        savedScale.value = 2.5;
      }
    });

  const composedGesture = Gesture.Simultaneous(
    pinchGesture,
    panGesture,
    doubleTapGesture
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    };
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1 bg-black justify-between">
          {/* Thanh tiêu đề đỉnh và nút đóng */}
          <View
            className="flex-row items-center justify-between px-5 z-20"
            style={{ paddingTop: Math.max(insets.top, 16) + 8, paddingBottom: 12 }}
          >
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
              className="w-10 h-10 rounded-full bg-white/10 items-center justify-center border border-white/15"
            >
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <Text className="text-[17px] font-hanken-bold text-white flex-1 text-center px-4" numberOfLines={1}>
              {title}
            </Text>

            <View className="w-10 h-10" />
          </View>

          {/* Vùng hiển thị ảnh đại diện toàn màn hình kèm cử chỉ thu phóng */}
          <View className="flex-1 justify-center items-center overflow-hidden">
            <GestureDetector gesture={composedGesture}>
              <Animated.View
                style={[
                  { width: SCREEN_WIDTH, height: SCREEN_WIDTH },
                  animatedStyle,
                ]}
              >
                <Image
                  source={{ uri: imageUrl || DEFAULT_AVATAR_URL }}
                  style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH }}
                  contentFit="contain"
                  transition={200}
                />
              </Animated.View>
            </GestureDetector>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
