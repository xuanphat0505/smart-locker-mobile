import React from "react";
import Svg, { Path } from "react-native-svg";

// Hệ toạ độ trùng với ảnh splash-icon.png 1024x1024 để logo vector chồng khít lên splash gốc
export const LOGO_VIEWBOX_SIZE = 1024;

const LOGO_INK = "#000000";
const DRAWER_FACE = "#FFFFFF";
// Độ dốc phối cảnh của các cạnh ngang trên tủ, dùng chung cho hình vẽ và hướng trượt tay nắm
export const LOGO_SLANT = 0.4344;

const P_PATH =
  "M131 229 L287 140 Q310 121 345 120 L690 120 C815 120 918 222 920 370 C921 470 860 545 760 601 L560 686 Q506 708 506 740 L506 844 L414 890 L414 625 Q414 568 478 544 L700 442 C740 420 757 390 756 355 C755 310 725 279 680 279 L280 279 Q255 276 200 256 L131 229 Z";

// Dựng hình bình hành nghiêng theo phối cảnh của tủ, yTop và yBottom được đo tại cạnh trái x1
function slantedRect(x1: number, x2: number, yTop: number, yBottom: number): string {
  const offset = LOGO_SLANT * (x2 - x1);
  const rightTop = (yTop + offset).toFixed(1);
  const rightBottom = (yBottom + offset).toFixed(1);
  return `M${x1} ${yTop} L${x2} ${rightTop} L${x2} ${rightBottom} L${x1} ${yBottom} Z`;
}

const CABINET_FRAME_PATH = slantedRect(103, 390, 243, 778);

const DRAWERS = [
  { top: 291, bottom: 413, handleTop: 407 },
  { top: 447, bottom: 580, handleTop: 567 },
  { top: 617, bottom: 755, handleTop: 727 },
].map(({ top, bottom, handleTop }) => ({
  face: slantedRect(136, 358, top, bottom),
  handle: slantedRect(288, 338, handleTop, handleTop + 31),
}));

export const LOGO_DRAWER_COUNT = DRAWERS.length;

interface LogoLayerProps {
  size: number;
}

interface LogoBodyProps extends LogoLayerProps {
  showHandles?: boolean;
}

interface LogoHandleProps extends LogoLayerProps {
  index: number;
}

// Logo gồm chữ P, khung tủ và ba ngăn kéo vẽ lại theo đúng vị trí trên splash gốc, có thể ẩn tay nắm để tách thành lớp chuyển động riêng
export const LogoMarkBody: React.FC<LogoBodyProps> = ({ size, showHandles = true }) => (
  <Svg
    width={size}
    height={size}
    viewBox={`0 0 ${LOGO_VIEWBOX_SIZE} ${LOGO_VIEWBOX_SIZE}`}
  >
    <Path d={P_PATH} fill={LOGO_INK} />
    <Path d={CABINET_FRAME_PATH} fill={LOGO_INK} />
    {DRAWERS.map((drawer) => (
      <React.Fragment key={drawer.face}>
        <Path d={drawer.face} fill={DRAWER_FACE} />
        {showHandles ? <Path d={drawer.handle} fill={LOGO_INK} /> : null}
      </React.Fragment>
    ))}
  </Svg>
);

// Tay nắm của một ngăn kéo vẽ trên lớp riêng cùng hệ toạ độ với logo, để trượt như chốt khoá
export const LogoMarkHandle: React.FC<LogoHandleProps> = ({ size, index }) => (
  <Svg
    width={size}
    height={size}
    viewBox={`0 0 ${LOGO_VIEWBOX_SIZE} ${LOGO_VIEWBOX_SIZE}`}
  >
    <Path d={DRAWERS[index].handle} fill={LOGO_INK} />
  </Svg>
);
