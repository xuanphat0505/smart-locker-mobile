import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";

interface ApprovalHeaderProps {
  buildingName?: string;
  onLogout: () => void;
}

// Thanh tiêu đề trên cùng hiển thị trạm tủ chỉ định và nút đăng xuất
export const ApprovalHeader: React.FC<ApprovalHeaderProps> = ({
  buildingName,
  onLogout,
}) => {
  return (
    <View className="flex-row justify-between items-center px-6 py-3 border-b border-slate-200/80 bg-white">
      <View className="flex-row items-center">
        <View className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-300 justify-center items-center mr-2.5">
          <Ionicons name="shield-outline" size={16} color={COLORS.primary} />
        </View>
        <View>
          <Text className="text-[10px] font-geist-semibold text-slate-400 uppercase tracking-[1px]">
            SMART LOCKER TERMINAL
          </Text>
          <Text className="text-[13px] font-hanken-bold text-slate-900">
            {buildingName || "TOWER S1.01 • LOBBY A"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onLogout}
        activeOpacity={0.7}
        className="flex-row items-center bg-red-50 px-3 py-1.5 rounded-lg border border-red-200"
      >
        <Ionicons name="log-out-outline" size={14} color={COLORS.error} />
        <Text className="text-[11px] font-geist text-red-600 ml-1">
          Sign Out
        </Text>
      </TouchableOpacity>
    </View>
  );
};
