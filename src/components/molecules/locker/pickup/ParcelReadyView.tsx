import React from "react";
import { View, Text, ScrollView, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS } from "@/constants/theme";

// Hình minh họa gốc 1536x1024; vùng chứa tủ nằm giữa ảnh nên cắt bớt phần nền trắng xung quanh
const ILLUSTRATION = require("../../../../../assets/images/parcel-ready-image.webp");
const IMAGE_WIDTH = 1536;
const IMAGE_HEIGHT = 1024;
const CROP_LEFT = 360;
const CROP_TOP = 170;
const CROP_WIDTH = 820;
const CROP_HEIGHT = 690;

interface ParcelReadyViewProps {
  lockerCode: string;
  onReceived: () => void;
  onNeedHelp: () => void;
}

// Màn hình hiện ngay khi tủ đã mở: hình tủ có cánh cửa hé mở, hướng dẫn lấy hàng và hai hành động
export const ParcelReadyView: React.FC<ParcelReadyViewProps> = ({
  lockerCode,
  onReceived,
  onNeedHelp,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // Tỉ lệ phóng ảnh sao cho vùng cắt vừa chiều rộng thẻ minh họa
  const frameWidth = width - 48;
  const scale = frameWidth / CROP_WIDTH;
  const frameHeight = CROP_HEIGHT * scale;
  const hasBox = lockerCode.trim().length > 0;

  return (
    <View className="flex-1">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingTop: insets.top + 24,
          paddingBottom: 16,
        }}
      >
        {/* Thẻ minh họa: nền trắng cùng màu nền của ảnh nên phần cắt liền mạch với thẻ */}
        <View
          className="rounded-3xl overflow-hidden mb-8"
          style={{ width: frameWidth, height: frameHeight }}
        >
          <Image
            source={ILLUSTRATION}
            contentFit="fill"
            accessibilityIgnoresInvertColors
            accessible={false}
            style={{
              position: "absolute",
              width: IMAGE_WIDTH * scale,
              height: IMAGE_HEIGHT * scale,
              left: -CROP_LEFT * scale,
              top: -CROP_TOP * scale,
            }}
          />
          {hasBox ? (
            <View
              className="absolute left-3 top-3 flex-row items-center bg-on-surface rounded-full px-3 py-1.5"
              accessibilityLabel={`Box ${lockerCode} is open`}
            >
              <Ionicons name="lock-open-outline" size={14} color={COLORS.onPrimary} />
              <Text className="text-[13px] font-geist-semibold text-white ml-1.5">
                Box {lockerCode}
              </Text>
            </View>
          ) : null}
        </View>

        <Text className="text-[26px] font-hanken-extrabold text-on-surface text-center mb-2">
          Pick up your parcel
        </Text>
        <Text className="text-[15px] font-hanken text-on-surface-variant text-center leading-[22px] px-4">
          {hasBox
            ? `Your parcel is in box ${lockerCode}.`
            : "Your parcel is ready to collect."}
        </Text>
        <Text className="text-[15px] font-hanken text-on-surface-variant text-center leading-[22px] px-4">
          Thank you for using Smart Locker. Please close the door after pickup.
        </Text>
      </ScrollView>

      {/* Hành động ghim cuối màn hình */}
      <View
        className="px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <GlowButton
          title="Parcel received"
          onPress={onReceived}
          variant="primary"
          size="lg"
          className="mb-2.5"
        />
        <GlowButton
          title="Need help"
          onPress={onNeedHelp}
          variant="secondary"
          size="md"
          icon={
            <Ionicons
              name="help-circle-outline"
              size={20}
              color={COLORS.onSurface}
            />
          }
        />
      </View>
    </View>
  );
};
