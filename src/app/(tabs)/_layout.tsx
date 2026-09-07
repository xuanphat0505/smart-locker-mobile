import React from "react";
import { Tabs, useRouter, usePathname } from "expo-router";
import { FloatingDarkNavBar, type TabName } from "@/components/organisms";
import { COLORS } from "@/constants/theme";

// Layout của cụm Tab điều hướng chính tích hợp Floating Navigation Bar 5 vị trí cân đối
export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Xác định tab hiện tại dựa vào đường dẫn route
  let currentTab: TabName = "index";
  if (pathname.includes("/shipments")) {
    currentTab = "shipments";
  } else if (pathname.includes("/scan")) {
    currentTab = "scan";
  } else if (pathname.includes("/history")) {
    currentTab = "history";
  } else if (pathname.includes("/profile")) {
    currentTab = "profile";
  }

  // Điều hướng khi người dùng nhấn vào từng tab
  const handleTabPress = (tab: TabName) => {
    if (tab === "index") {
      router.replace("/(tabs)");
    } else if (tab === "shipments") {
      router.replace("/(tabs)/shipments");
    } else if (tab === "scan") {
      router.push("/(tabs)/scan");
    } else if (tab === "history") {
      router.replace("/(tabs)/history");
    } else if (tab === "profile") {
      router.replace("/(tabs)/profile");
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: "none" }, // Ẩn tab bar mặc định để dùng FloatingDarkNavBar
        sceneStyle: { backgroundColor: COLORS.background },
      }}
      tabBar={() => {
        if (currentTab === "scan") return null;

        return (
          <FloatingDarkNavBar
            currentTab={currentTab}
            onTabPress={handleTabPress}
          />
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Trang chủ" }} />
      <Tabs.Screen name="shipments" options={{ title: "Bưu phẩm" }} />
      <Tabs.Screen name="scan" options={{ title: "Quét mã" }} />
      <Tabs.Screen name="history" options={{ title: "Lịch sử" }} />
      <Tabs.Screen name="profile" options={{ title: "Cá nhân" }} />
    </Tabs>
  );
}
