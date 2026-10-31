import React from "react";
import { View, Text } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { BannerSlideData } from "../../../constants/bannerSlides";

interface BannerSlideProps {
  slide: BannerSlideData;
  width: number;
  height: number;
}

// Một slide của banner: ảnh nền phủ kín, giữ phía có tủ để không bị cắt, chữ nằm ở phía còn lại
export const BannerSlide: React.FC<BannerSlideProps> = ({ slide, width, height }) => {
  const isRight = slide.textSide === "right";

  return (
    <View
      style={{ width, height }}
      accessible
      accessibilityLabel={`${slide.eyebrow}. ${slide.title.replace("\n", " ")}. ${slide.badgeText}`}
    >
      <Image
        source={slide.image}
        contentFit="cover"
        contentPosition={isRight ? "left" : "right"}
        accessible={false}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <View
        className="flex-1 justify-center px-5"
        style={{ alignItems: isRight ? "flex-end" : "flex-start" }}
      >
        <View style={{ maxWidth: "52%", alignItems: isRight ? "flex-end" : "flex-start" }}>
          <Text
            className="text-[12px] font-hanken-bold text-white/60"
            style={{ textAlign: isRight ? "right" : "left" }}
          >
            {slide.eyebrow}
          </Text>
          <Text
            className="text-[21px] font-hanken-extrabold text-white leading-[26px] mt-1 mb-3"
            style={{ textAlign: isRight ? "right" : "left" }}
          >
            {slide.title}
          </Text>
          <View className="flex-row items-center">
            <Ionicons name={slide.badgeIcon} size={11} color="#FFFFFF99" />
            <Text className="text-[11px] font-geist-semibold text-white/70 ml-1.5 shrink">
              {slide.badgeText}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};
