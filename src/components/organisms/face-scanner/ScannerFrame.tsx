import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";
import Svg, { Rect } from "react-native-svg";
import {
  SVG_WIDTH,
  SVG_HEIGHT,
  SVG_PADDING,
  OVAL_WIDTH,
  OVAL_HEIGHT,
  RX,
  RY,
  STROKE_WIDTH,
  ValidationState,
} from "./types";
import { COLORS } from "@/constants/theme";

interface ScannerFrameProps {
  ovalRef: React.RefObject<View | null>;
  previewUri: string | null;
  validationState: ValidationState;
  errorMessage: string | null;
  ovalBorderColor: string;
  onOvalLayout: () => void;
}

// Khung hiển thị hình oval chứa vùng xem trực tiếp từ camera hoặc ảnh chụp cùng nhãn hướng dẫn
export const ScannerFrame: React.FC<ScannerFrameProps> = ({
  ovalRef,
  previewUri,
  validationState,
  errorMessage,
  ovalBorderColor,
  onOvalLayout,
}) => {
  // Lấy tiêu đề hướng dẫn tương ứng trạng thái
  const getGuideTitle = () => {
    if (validationState === "error") return "No valid face detected";
    if (validationState === "success") return "Face verified successfully!";
    if (previewUri) return "Check face photo clarity";
    return "Center your face in the frame";
  };

  // Lấy dòng mô tả chi tiết hướng dẫn người dùng
  const getGuideDescription = () => {
    if (errorMessage) return errorMessage;
    if (validationState === "success") {
      return "Valid real face detected. Completing registration...";
    }
    if (previewUri) {
      return "Ensure the photo is clear, without glare or blur";
    }
    return "Stand in a well-lit area, remove masks or sunglasses";
  };

  return (
    <View className="flex-1 items-center justify-center px-4">
      <View
        style={{
          width: SVG_WIDTH,
          height: SVG_HEIGHT,
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <Svg
          width={SVG_WIDTH}
          height={SVG_HEIGHT}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          style={StyleSheet.absoluteFillObject}
        >
          <Rect
            x={SVG_PADDING}
            y={SVG_PADDING}
            width={OVAL_WIDTH}
            height={OVAL_HEIGHT}
            rx={RX}
            ry={RY}
            stroke={ovalBorderColor}
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
        </Svg>

        <View
          ref={ovalRef}
          onLayout={onOvalLayout}
          style={{
            width: OVAL_WIDTH,
            height: OVAL_HEIGHT,
            borderRadius: RX,
            overflow: "hidden",
          }}
        >
          {previewUri ? (
            <Image
              source={{ uri: previewUri }}
              style={{ width: OVAL_WIDTH, height: OVAL_HEIGHT }}
              resizeMode="cover"
            />
          ) : null}
        </View>

        {previewUri && validationState === "validating" && (
          <View
            style={{
              ...StyleSheet.absoluteFillObject,
              borderRadius: RX,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="large" color={COLORS.onPrimary} />
            <Text
              style={{
                color: COLORS.outline,
                fontSize: 11,
                fontFamily: "Geist",
                marginTop: 10,
                letterSpacing: 0.5,
              }}
            >
              Verifying...
            </Text>
          </View>
        )}
      </View>

      <View className="mt-5 items-center px-6">
        <Text className="text-white text-base font-hanken-extrabold text-center mb-1">
          {getGuideTitle()}
        </Text>
        <Text className="text-slate-300 text-xs font-geist text-center leading-[18px]">
          {getGuideDescription()}
        </Text>
      </View>
    </View>
  );
};
