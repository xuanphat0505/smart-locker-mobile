import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { UserProfile } from "@/types/auth.interface";
import { getApprovalBadgeConfig, getApprovalLabel } from "@/utils/badge-color";
import { UserAvatar } from "./UserAvatar";

interface ProfileHeaderInfoProps {
  user: UserProfile | null | undefined;
}

// Khối thông tin hồ sơ cư dân: ảnh đại diện, liên hệ và huy hiệu trạng thái xác thực
export const ProfileHeaderInfo: React.FC<ProfileHeaderInfoProps> = ({
  user,
}) => {
  const badgeConfig = getApprovalBadgeConfig(user?.approvalStatus);

  return (
    <View className="items-center my-3">
      <View className="mb-3">
        <UserAvatar size={80} showEditBadge />
      </View>

      <Text className="text-[20px] font-hanken-extrabold text-slate-900 mb-0.5">
        {user?.name || "Resident"}
      </Text>
      <Text className="text-[12px] font-geist text-slate-500">
        {user?.phone || "No phone number updated"}
      </Text>
      <Text className="text-[12px] font-geist text-slate-500 mb-2.5">
        {user?.email || "No email updated"}
      </Text>

      <View
        className={`flex-row items-center ${badgeConfig.bgColor} px-3 py-1 rounded-full border ${badgeConfig.borderColor}`}
      >
        <Ionicons name={badgeConfig.icon} size={13} color={badgeConfig.color} />
        <Text
          className={`text-[11px] font-geist-semibold ${badgeConfig.textColor} ml-1.5`}
        >
          {getApprovalLabel(user?.approvalStatus)}
        </Text>
      </View>
    </View>
  );
};
