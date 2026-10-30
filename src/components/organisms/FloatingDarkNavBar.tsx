import React from "react";
import { View, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, SHADOW } from "@/constants/theme";

export type TabName = "index" | "shipments" | "scan" | "history" | "profile";

type IconName = keyof typeof Ionicons.glyphMap;

interface FloatingDarkNavBarProps {
  currentTab: TabName;
  onTabPress: (tab: TabName) => void;
  className?: string;
}

// Bốn tab thường: icon nét mảnh khi chưa chọn, icon đặc khi đang chọn
const SIDE_TABS: Record<
  Exclude<TabName, "scan">,
  { icon: IconName; activeIcon: IconName }
> = {
  index: { icon: "grid-outline", activeIcon: "grid" },
  history: { icon: "time-outline", activeIcon: "time" },
  shipments: { icon: "paper-plane-outline", activeIcon: "paper-plane" },
  profile: { icon: "person-outline", activeIcon: "person" },
};

// Một tab thường: tab đang chọn đổi sang icon đặc màu đậm kèm chấm nhỏ bên dưới, không dùng nền
const SideTab: React.FC<{
  name: Exclude<TabName, "scan">;
  active: boolean;
  onPress: (tab: TabName) => void;
}> = ({ name, active, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={() => onPress(name)}
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    className="w-11 h-11 rounded-[50%] items-center justify-center"
  >
    <Ionicons
      name={active ? SIDE_TABS[name].activeIcon : SIDE_TABS[name].icon}
      size={22}
      color={active ? "#0F172A" : "#94A3B8"}
    />
    <View
      className={`absolute bottom-0.5 w-1 h-1 rounded-full ${
        active ? "bg-slate-900" : "bg-transparent"
      }`}
    />
  </TouchableOpacity>
);

// Thanh điều hướng đáy nổi bo cong nền trắng, bốn tab thường tối giản và nút quét mã ở giữa là phần tử đặc duy nhất
export const FloatingDarkNavBar: React.FC<FloatingDarkNavBarProps> = ({
  currentTab,
  onTabPress,
  className = "",
}) => {
  const insets = useSafeAreaInsets();

  // Xử lý rung xúc giác và chuyển đổi tab
  const handlePress = (tab: TabName) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onTabPress(tab);
  };

  return (
    <View
      className={`absolute left-5 right-5 items-center ${className}`}
      style={{
        bottom: Platform.OS === "ios" ? Math.max(insets.bottom, 12) : 18,
      }}
    >
      <View
        className="flex-row items-center justify-around bg-white rounded-full py-2 px-3 border border-slate-200/80 w-full shadow-lg"
        style={SHADOW.cardHover}
      >
        <SideTab
          name="index"
          active={currentTab === "index"}
          onPress={handlePress}
        />
        <SideTab
          name="history"
          active={currentTab === "history"}
          onPress={handlePress}
        />

        {/* Nút trung tâm: quét mã QR trạm tủ, là phần tử đặc duy nhất trên thanh nên nổi bật hơn các tab */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handlePress("scan")}
          className="w-13 h-13 rounded-full bg-[#111315] items-center justify-center shadow-md p-3"
          style={SHADOW.darkCard}
        >
          <Ionicons name="scan-outline" size={24} color={COLORS.onPrimary} />
        </TouchableOpacity>

        <SideTab
          name="shipments"
          active={currentTab === "shipments"}
          onPress={handlePress}
        />
        <SideTab
          name="profile"
          active={currentTab === "profile"}
          onPress={handlePress}
        />
      </View>
    </View>
  );
};
