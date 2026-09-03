import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ApprovalHeaderProps {
  buildingName?: string;
  onLogout: () => void;
}

// Thanh tiêu đề trên cùng hiển thị tòa nhà chỉ định và nút đăng xuất
export const ApprovalHeader: React.FC<ApprovalHeaderProps> = ({
  buildingName,
  onLogout,
}) => {
  return (
    <View className="flex-row justify-between items-center px-6 py-3 border-b border-[#1A1E26]">
      <View className="flex-row items-center">
        <View className="w-8 h-8 rounded-[10px] bg-[#14161B] border border-[#222733] justify-center items-center mr-2.5">
          <Ionicons name="shield-outline" size={16} color="#FF6B00" />
        </View>
        <View>
          <Text className="text-[10px] font-geist-semibold text-[#94A3B8] uppercase tracking-[1px]">
            TRẠM TỦ THÔNG MINH
          </Text>
          <Text className="text-[13px] font-hanken-bold text-white">
            {buildingName || "TÒA S1.01 • SẢNH A"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onLogout}
        activeOpacity={0.7}
        className="flex-row items-center bg-[#14161B] px-3 py-1.5 rounded-[8px] border border-[#222733]"
      >
        <Ionicons name="log-out-outline" size={14} color="#EF4444" />
        <Text className="text-[11px] font-geist text-[#EF4444] ml-1">
          Đăng xuất
        </Text>
      </TouchableOpacity>
    </View>
  );
};
