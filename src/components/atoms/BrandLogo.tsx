import React from "react";
import { Image } from "react-native";

const LOGO_SOURCE = require("../../../assets/images/logo-mark.png");

interface BrandLogoProps {
  size?: number;
}

// Logo thương hiệu PARCELYN dạng ảnh vuông nền trong suốt, dùng chung cho các header
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 32 }) => {
  return (
    <Image
      source={LOGO_SOURCE}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="PARCELYN logo"
    />
  );
};
