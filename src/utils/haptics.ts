import * as Haptics from "expo-haptics";

// Chạy một lệnh rung và bỏ qua mọi lỗi, cả lỗi đồng bộ lẫn lỗi bất đồng bộ, trên thiết bị hoặc môi trường không hỗ trợ
const runHaptic = (action: () => Promise<void>) => {
  try {
    action().catch(() => {});
  } catch {}
};

// Phản hồi rung va chạm, mặc định mức nhẹ
export const safeImpact = (
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
) => runHaptic(() => Haptics.impactAsync(style));

// Phản hồi rung báo kết quả thành công, cảnh báo hoặc lỗi, mặc định là thành công
export const safeNotification = (
  type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType
    .Success,
) => runHaptic(() => Haptics.notificationAsync(type));

// Phản hồi rung khi thay đổi lựa chọn
export const safeSelection = () => runHaptic(() => Haptics.selectionAsync());
