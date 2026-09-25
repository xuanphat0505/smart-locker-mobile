import { Dimensions } from "react-native";

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
  Dimensions.get("window");
export const OVAL_WIDTH = Math.min(SCREEN_WIDTH * 0.72, 280);
export const OVAL_HEIGHT = OVAL_WIDTH * 1.34;
export const STROKE_WIDTH = 5;
export const SVG_PADDING = STROKE_WIDTH * 2;
export const SVG_WIDTH = OVAL_WIDTH + SVG_PADDING * 2;
export const SVG_HEIGHT = OVAL_HEIGHT + SVG_PADDING * 2;
export const RX = OVAL_WIDTH / 2;
export const RY = OVAL_WIDTH / 2;

// Màu sắc viền oval tương ứng từng trạng thái xác thực
export const BORDER_COLOR = {
  idle: "rgba(255, 255, 255, 0.28)",
  validating: "rgba(59, 130, 246, 0.8)",
  success: "rgba(16, 185, 129, 0.95)",
  error: "rgba(239, 68, 68, 0.95)",
};

export type ValidationState = "idle" | "validating" | "success" | "error";

export interface FacePoseScannerProps {
  mode: "register" | "security";
  onComplete: (faceImageBase64: string) => void | Promise<void>;
  onCancel: () => void;
  onSkip?: () => void;
  isSubmitting?: boolean;
}
