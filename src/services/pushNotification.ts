import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { userApi } from "@/apis/userApi";
import { describeErrorForLog } from "@/apis/client";
import { COLORS } from "@/constants/theme";

// Cấu hình trình xử lý hiển thị banner cửa sổ thông báo khi ứng dụng đang mở
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Thiết lập các kênh thông báo với độ ưu tiên cao nhất trên hệ điều hành Android
export const setupNotificationChannelsAsync = async (): Promise<void> => {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync("approval_status", {
    name: "Trạng thái phê duyệt hồ sơ",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: COLORS.success,
    enableVibrate: true,
    showBadge: true,
    sound: "default",
  });

  await Notifications.setNotificationChannelAsync("package_arrived", {
    name: "Thông báo bưu kiện mới",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 300, 200, 300],
    lightColor: "#00E5FF",
    enableVibrate: true,
    showBadge: true,
    sound: "default",
  });

  await Notifications.setNotificationChannelAsync("default", {
    name: "Thông báo hệ thống",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#00E5FF",
    enableVibrate: true,
    showBadge: true,
    sound: "default",
  });
};

// Xin quyền thông báo từ hệ điều hành và lấy mã Expo Push Token của thiết bị
export const registerForPushNotificationsAsync = async (): Promise<
  string | null
> => {
  if (Platform.OS === "web") return null;

  try {
    await setupNotificationChannelsAsync();

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return null;
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return tokenData.data;
  } catch (error) {
    console.warn("Không thể lấy mã Push Token của thiết bị:", describeErrorForLog(error));
    return null;
  }
};

// Đăng ký mã push token thiết bị và đồng bộ trực tiếp lên máy chủ
export const registerAndSyncPushToken = async (): Promise<string | null> => {
  try {
    const pushToken = await registerForPushNotificationsAsync();
    if (pushToken) {
      await userApi.updatePushToken(pushToken);
    }
    return pushToken;
  } catch (error) {
    console.warn("Lỗi khi đồng bộ mã push token lên máy chủ:", describeErrorForLog(error));
    return null;
  }
};

// Đăng ký bộ lắng nghe khi người dùng chạm vào cửa sổ thông báo trên thiết bị
export const setupNotificationResponseListener = (
  onNotificationPress: (data: Record<string, any>) => void,
) => {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data || {};
    onNotificationPress(data);
  });
};

// Đăng ký bộ lắng nghe khi nhận thông báo trong lúc ứng dụng đang chạy
export const setupNotificationReceivedListener = (
  onNotificationReceived: (notification: Notifications.Notification) => void,
) => {
  return Notifications.addNotificationReceivedListener((notification) => {
    onNotificationReceived(notification);
  });
};
