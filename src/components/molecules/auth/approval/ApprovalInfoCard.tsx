import React from "react";
import { View, Text } from "react-native";
import { UserProfile } from "@/types/auth.interface";

interface ApprovalInfoCardProps {
  user: UserProfile;
}

// Thẻ tổng hợp thông tin hồ sơ định danh của cư dân
export const ApprovalInfoCard: React.FC<ApprovalInfoCardProps> = ({ user }) => {
  return (
    <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-6">
      <View className="flex-row justify-between items-center mb-2.5">
        <Text className="text-[11px] font-geist text-slate-400 uppercase">
          Registered Resident
        </Text>
        <Text className="text-[13px] font-hanken-bold text-slate-900">
          {user.name || "Resident"}
        </Text>
      </View>
      <View className="h-[1px] bg-slate-100 my-1" />
      <View className="flex-row justify-between items-center my-1.5">
        <Text className="text-[11px] font-geist text-slate-400 uppercase">
          Assigned Apartment
        </Text>
        <Text className="text-[13px] font-geist-semibold text-primary">
          {user.apartment || "Unit"}
        </Text>
      </View>
      <View className="h-[1px] bg-slate-100 my-1" />
      <View className="flex-row justify-between items-center mt-2.5">
        <Text className="text-[11px] font-geist text-slate-400 uppercase">
          Phone Number
        </Text>
        <Text className="text-[12px] font-geist text-slate-700">
          {user.phone || "Not provided"}
        </Text>
      </View>
    </View>
  );
};
