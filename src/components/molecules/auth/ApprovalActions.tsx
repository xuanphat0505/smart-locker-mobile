import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ApprovalStatus } from "@/types/auth.interface";

interface ApprovalActionsProps {
  status: ApprovalStatus;
  isChecking: boolean;
  onCheckStatus: () => void;
  onCallHotline: () => void;
}

// Cụm nút hành động tương tác kiểm tra trạng thái và liên hệ ban quản lý
export const ApprovalActions: React.FC<ApprovalActionsProps> = ({
  status,
  isChecking,
  onCheckStatus,
  onCallHotline,
}) => {
  return (
    <View className="space-y-3">
      {status === "PENDING" && (
        <TouchableOpacity
          onPress={onCheckStatus}
          disabled={isChecking}
          activeOpacity={0.8}
          className="h-[52px] bg-[#FF6B00] rounded-[16px] justify-center items-center flex-row shadow-lg mb-3"
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color="#FFFFFF"
            style={{
              transform: [{ rotate: isChecking ? "180deg" : "0deg" }],
            }}
          />
          <Text className="text-[13px] font-geist-semibold text-white tracking-[0.5px] ml-2">
            {isChecking ? "ĐANG ĐỒNG BỘ..." : "KIỂM TRA LẠI TRẠNG THÁI"}
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={onCallHotline}
        activeOpacity={0.7}
        className="h-[50px] bg-[#14161B] rounded-[16px] justify-center items-center flex-row border border-[#262D3D]"
      >
        <Ionicons name="call-outline" size={16} color="#CBD5E1" />
        <Text className="text-[13px] font-geist-semibold text-[#CBD5E1] ml-2">
          Hotline Ban Quản Lý Sảnh: 1900 8888
        </Text>
      </TouchableOpacity>
    </View>
  );
};
