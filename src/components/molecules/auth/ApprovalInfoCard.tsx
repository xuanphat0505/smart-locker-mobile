import React from "react";
import { View, Text } from "react-native";
import { UserProfile } from "@/types/auth.interface";

interface ApprovalInfoCardProps {
  user: UserProfile;
}

// Thẻ tổng hợp thông tin hồ sơ định danh của cư dân
export const ApprovalInfoCard: React.FC<ApprovalInfoCardProps> = ({ user }) => {
  return (
    <View className="bg-[#121419] border border-[#222733] rounded-[18px] p-4 mb-6">
      <View className="flex-row justify-between items-center mb-2.5">
        <Text className="text-[11px] font-geist text-[#64748B] uppercase">
          Cư dân đăng ký
        </Text>
        <Text className="text-[13px] font-hanken-bold text-white">
          {user.name || "Cư dân"}
        </Text>
      </View>
      <View className="h-[1px] bg-[#1A1E26] my-1" />
      <View className="flex-row justify-between items-center my-1.5">
        <Text className="text-[11px] font-geist text-[#64748B] uppercase">
          Căn hộ chỉ định
        </Text>
        <Text className="text-[13px] font-geist-semibold text-[#FF8533]">
          {user.apartment || "Căn hộ"}
        </Text>
      </View>
      <View className="h-[1px] bg-[#1A1E26] my-1" />
      <View className="flex-row justify-between items-center mt-2.5">
        <Text className="text-[11px] font-geist text-[#64748B] uppercase">
          Số điện thoại
        </Text>
        <Text className="text-[12px] font-geist text-[#CBD5E1]">
          {user.phone || "Chưa cập nhật"}
        </Text>
      </View>
    </View>
  );
};
