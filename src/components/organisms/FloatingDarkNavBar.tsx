import React from "react";
import { View, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SHADOW } from "@/constants/theme";

export type TabName = "index" | "shipments" | "scan" | "history" | "profile";

interface FloatingDarkNavBarProps {
  currentTab: TabName;
  onTabPress: (tab: TabName) => void;
  className?: string;
}

// Thanh điều hướng đáy nổi bo cong chuẩn phong cách Citibox với nền trắng, nút home xanh và nút quét mã than chì
export const FloatingDarkNavBar: React.FC<FloatingDarkNavBarProps> = ({
  currentTab,
  onTabPress,
  className = "",
}) => {
  const insets = useSafeAreaInsets();

  // Xử lý rung xúc giác và chuyển đổi tab
  const handlePress = (tab: TabName) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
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
        {/* Tab 1: Trang chủ - Nút tròn màu xanh cobalt khi active */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handlePress("index")}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            currentTab === "index" ? "bg-primary" : "bg-transparent"
          }`}
        >
          <Ionicons
            name={currentTab === "index" ? "grid" : "grid-outline"}
            size={20}
            color={currentTab === "index" ? "#FFFFFF" : "#64748B"}
          />
        </TouchableOpacity>

        {/* Tab 2: Lịch sử nhận hàng */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handlePress("history")}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            currentTab === "history" ? "bg-primary" : "bg-transparent"
          }`}
        >
          <Ionicons
            name={currentTab === "history" ? "time" : "time-outline"}
            size={22}
            color={currentTab === "history" ? "#FFFFFF" : "#64748B"}
          />
        </TouchableOpacity>

        {/* Nút trung tâm: Quét mã QR trạm tủ màu đen than chì nổi bật */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handlePress("scan")}
          className="w-13 h-13 rounded-full bg-[#111315] items-center justify-center shadow-md p-3"
          style={SHADOW.darkCard}
        >
          <Ionicons name="scan-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Tab 4: Danh sách bưu phẩm */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handlePress("shipments")}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            currentTab === "shipments" ? "bg-primary" : "bg-transparent"
          }`}
        >
          <Ionicons
            name={currentTab === "shipments" ? "paper-plane" : "paper-plane-outline"}
            size={20}
            color={currentTab === "shipments" ? "#FFFFFF" : "#64748B"}
          />
        </TouchableOpacity>

        {/* Tab 5: Trang tài khoản cá nhân */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handlePress("profile")}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            currentTab === "profile" ? "bg-primary" : "bg-transparent"
          }`}
        >
          <Ionicons
            name={currentTab === "profile" ? "person" : "person-outline"}
            size={20}
            color={currentTab === "profile" ? "#FFFFFF" : "#64748B"}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};
