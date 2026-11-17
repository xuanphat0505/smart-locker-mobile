import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ApprovalStatus } from "@/types/auth.interface";
import { COLORS } from "@/constants/theme";

interface ApprovalActionsProps {
  status: ApprovalStatus;
  isChecking: boolean;
  onCheckStatus: () => void;
  onCallHotline: () => void;
  hotline?: string;
}

// Cụm nút hành động tương tác kiểm tra trạng thái và liên hệ ban quản lý
export const ApprovalActions: React.FC<ApprovalActionsProps> = ({
  status,
  isChecking,
  onCheckStatus,
  onCallHotline,
  hotline,
}) => {
  return (
    <View className="space-y-3">
      {status === "PENDING" && (
        <TouchableOpacity
          onPress={onCheckStatus}
          disabled={isChecking}
          activeOpacity={0.8}
          className="h-[52px] bg-primary rounded-2xl justify-center items-center flex-row mb-3"
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color={COLORS.onPrimary}
            style={{
              transform: [{ rotate: isChecking ? "180deg" : "0deg" }],
            }}
          />
          <Text className="text-[13px] font-geist-semibold text-white tracking-[0.5px] ml-2">
            {isChecking ? "SYNCING STATUS..." : "CHECK APPROVAL STATUS"}
          </Text>
        </TouchableOpacity>
      )}

      {/* Chỉ hiển thị nút gọi khi tòa nhà đã cấu hình hotline */}
      {hotline ? (
        <TouchableOpacity
          onPress={onCallHotline}
          activeOpacity={0.7}
          className="h-[50px] bg-white rounded-2xl justify-center items-center flex-row border border-slate-200"
        >
          <Ionicons name="call-outline" size={16} color={COLORS.primary} />
          <Text className="text-[13px] font-geist-semibold text-slate-700 ml-2">
            Management Office Hotline: {hotline}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
