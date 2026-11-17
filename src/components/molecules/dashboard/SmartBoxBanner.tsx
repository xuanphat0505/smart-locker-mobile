import React, { useCallback, useState } from "react";
import { View, ViewStyle, LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { SHADOW } from "@/constants/theme";
import { useBannerAutoplay } from "@/hooks/ui/useBannerAutoplay";
import { BANNER_SLIDES, BannerSlideData } from "@/constants/bannerSlides";
import { BannerSlide } from "./BannerSlide";
import { BannerPagination } from "./BannerPagination";

const BANNER_HEIGHT = 180;

interface SmartBoxBannerProps {
  className?: string;
  style?: ViewStyle;
}

// Banner giới thiệu tủ thông minh dạng slide vuốt ngang, mỗi slide là một ảnh nền đen cùng chữ ở phía trống của ảnh
export const SmartBoxBanner: React.FC<SmartBoxBannerProps> = ({
  className = "",
  style,
}) => {
  const [width, setWidth] = useState(0);
  const scrollX = useSharedValue(0);
  const { listRef, handlers } = useBannerAutoplay<BannerSlideData>(
    BANNER_SLIDES.length,
    width,
  );

  // Cập nhật vị trí cuộn trên luồng giao diện để chấm trang chạy theo ngón tay
  const handleScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  // Lấy chiều rộng thật của banner để mỗi slide đúng một trang
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  }, []);

  // Dựng một slide với chiều rộng bằng khung banner
  const renderSlide = useCallback(
    ({ item }: { item: BannerSlideData }) => (
      <BannerSlide slide={item} width={width} height={BANNER_HEIGHT} />
    ),
    [width],
  );

  return (
    <View
      onLayout={handleLayout}
      className={`bg-neutral-950 rounded-[28px] mb-5 overflow-hidden ${className}`}
      style={[{ height: BANNER_HEIGHT }, SHADOW.darkCard, style]}
    >
      {width > 0 ? (
        <>
          <Animated.FlatList
            ref={listRef}
            {...handlers}
            data={BANNER_SLIDES}
            keyExtractor={(slide) => slide.id}
            renderItem={renderSlide}
            horizontal
            pagingEnabled
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            initialNumToRender={1}
            windowSize={3}
          />
          {BANNER_SLIDES.length > 1 ? (
            <BannerPagination
              count={BANNER_SLIDES.length}
              scrollX={scrollX}
              pageWidth={width}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
};
