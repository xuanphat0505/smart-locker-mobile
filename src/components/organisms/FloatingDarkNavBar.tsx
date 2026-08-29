import React from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/useAuthStore";
import { COLORS, SHADOW } from "@/constants/theme";

export type TabName = "index" | "shipments" | "scan" | "history" | "profile";

interface FloatingDarkNavBarProps {
  currentTab: TabName;
  onTabPress: (tab: TabName) => void;
  className?: string;
}

// Thanh điều hướng đáy nổi bo cong 5 vị trí cân đối đối xứng 50% hoàn hảo
export const FloatingDarkNavBar: React.FC<FloatingDarkNavBarProps> = ({
  currentTab,
  onTabPress,
  className = "",
}) => {
  const insets = useSafeAreaInsets();
  const { currentRole } = useAuthStore();
  const isResident = currentRole === "RESIDENT";

  const handlePress = (tab: TabName) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onTabPress(tab);
  };

  return (
    <View
      className={`absolute left-4 right-4 items-center ${className}`}
      style={{
        bottom: Platform.OS === "ios" ? Math.max(insets.bottom, 12) : 16,
      }}
    >
      <View
        className="flex-row items-center justify-between bg-surface rounded-full py-2 px-2 border-[1.5px] border-outline w-full"
        style={SHADOW.card}
      >
        {/* Tab 1: Trang chủ / Ca giao */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => handlePress("index")}
          className="items-center justify-center flex-1 py-1 px-0.5"
        >
          <Ionicons
            name={
              isResident
                ? currentTab === "index"
                  ? "home"
                  : "home-outline"
                : currentTab === "index"
                  ? "clipboard"
                  : "clipboard-outline"
            }
            size={20}
            color={
              currentTab === "index" ? COLORS.primary : COLORS.onSurfaceSubtle
            }
          />
          <Text
            className={`text-[9px] font-hanken-bold mt-0.5 text-center ${
              currentTab === "index" ? "text-primary" : "text-on-surface-subtle"
            }`}
            numberOfLines={1}
          >
            {isResident ? "Trang chủ" : "Ca giao"}
          </Text>
        </TouchableOpacity>

        {/* Tab 2: Bưu phẩm / Trạm tủ */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => handlePress("shipments")}
          className="items-center justify-center flex-1 py-1 px-0.5"
        >
          <Ionicons
            name={
              isResident
                ? currentTab === "shipments"
                  ? "cube"
                  : "cube-outline"
                : currentTab === "shipments"
                  ? "business"
                  : "business-outline"
            }
            size={20}
            color={
              currentTab === "shipments"
                ? COLORS.primary
                : COLORS.onSurfaceSubtle
            }
          />
          <Text
            className={`text-[9px] font-hanken-bold mt-0.5 text-center ${
              currentTab === "shipments"
                ? "text-primary"
                : "text-on-surface-subtle"
            }`}
            numberOfLines={1}
          >
            {isResident ? "Bưu phẩm" : "Trạm tủ"}
          </Text>
        </TouchableOpacity>

        {/* TRỌNG TÂM: NÚT QUÉT TRÒN CÂN BẰNG CHÍNH GIỮA 50% */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handlePress("scan")}
          className="-top-6 items-center justify-center"
          style={[SHADOW.glowOrange, { borderRadius: 28 }]}
        >
          <LinearGradient
            colors={["#FF6B00", "#FF8533"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-14 h-14 justify-center items-center border-[3px] border-background"
            style={{ borderRadius: 28, overflow: "hidden" }}
          >
            <Ionicons
              name={isResident ? "qr-code" : "barcode-outline"}
              size={24}
              color="#FFFFFF"
            />
          </LinearGradient>
        </TouchableOpacity>

        {/* Tab 4: Lịch sử / Nhật ký */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => handlePress("history")}
          className="items-center justify-center flex-1 py-1 px-0.5"
        >
          <Ionicons
            name={currentTab === "history" ? "time" : "time-outline"}
            size={20}
            color={
              currentTab === "history" ? COLORS.primary : COLORS.onSurfaceSubtle
            }
          />
          <Text
            className={`text-[9px] font-hanken-bold mt-0.5 text-center ${
              currentTab === "history"
                ? "text-primary"
                : "text-on-surface-subtle"
            }`}
            numberOfLines={1}
          >
            Lịch sử
          </Text>
        </TouchableOpacity>

        {/* Tab 5: Cá nhân / Hiệu suất */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => handlePress("profile")}
          className="items-center justify-center flex-1 py-1 px-0.5"
        >
          <Ionicons
            name={
              isResident
                ? currentTab === "profile"
                  ? "person"
                  : "person-outline"
                : currentTab === "profile"
                  ? "stats-chart"
                  : "stats-chart-outline"
            }
            size={20}
            color={
              currentTab === "profile" ? COLORS.primary : COLORS.onSurfaceSubtle
            }
          />
          <Text
            className={`text-[9px] font-hanken-bold mt-0.5 text-center ${
              currentTab === "profile"
                ? "text-primary"
                : "text-on-surface-subtle"
            }`}
            numberOfLines={1}
          >
            {isResident ? "Cá nhân" : "Hiệu suất"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
