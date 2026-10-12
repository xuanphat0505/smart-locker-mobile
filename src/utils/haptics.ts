import * as Haptics from "expo-haptics";

// Phản hồi rung nhẹ, bỏ qua lỗi trên thiết bị hoặc môi trường không hỗ trợ
export const safeImpact = (
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
) => {
  try {
    Haptics.impactAsync(style);
  } catch {}
};
