import React from "react";
import { View, Text } from "react-native";
import { ApprovalStatus } from "@/types/auth.interface";

interface ApprovalStatusBannerProps {
  status: ApprovalStatus;
  apartment?: string;
  rejectedReason?: string;
}

// Khối tiêu đề và thông báo phản ánh trạng thái xét duyệt hồ sơ cư dân
export const ApprovalStatusBanner: React.FC<ApprovalStatusBannerProps> = ({
  status,
  apartment,
  rejectedReason,
}) => {
  if (status === "ACTIVE") {
    return (
      <View className="items-center mb-6">
        <View className="flex-row items-center bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-2">
          <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
          <Text className="text-[11px] font-geist-semibold text-emerald-700 tracking-[1px] uppercase">
            APPLICATION APPROVED
          </Text>
        </View>
        <Text className="text-[24px] font-hanken-extrabold text-slate-900 text-center mb-1">
          ACCESS GRANTED
        </Text>
        <Text className="text-[13px] font-geist text-slate-500 text-center">
          Smart locker access granted. Redirecting to home dashboard...
        </Text>
      </View>
    );
  }

  if (status === "REJECTED") {
    return (
      <View className="items-center mb-6">
        <View className="flex-row items-center bg-red-50 px-3 py-1 rounded-full border border-red-200 mb-2">
          <View className="w-2 h-2 rounded-full bg-red-500 mr-2" />
          <Text className="text-[11px] font-geist-semibold text-red-700 tracking-[1px] uppercase">
            APPLICATION REJECTED
          </Text>
        </View>
        <Text className="text-[22px] font-hanken-extrabold text-slate-900 text-center mb-2">
          Verification Required
        </Text>
        <View className="bg-red-50/60 border border-red-200 rounded-2xl p-4 w-full mb-2">
          <Text className="text-[11px] font-geist text-red-600 uppercase tracking-[0.5px] mb-1 font-bold">
            REASON FROM MANAGEMENT:
          </Text>
          <Text className="text-[13px] font-hanken text-slate-700 leading-5">
            {rejectedReason ||
              "Apartment unit information could not be verified against the resident registry. Please contact lobby reception."}
          </Text>
        </View>
      </View>
    );
  }

  if (status === "SUSPENDED") {
    return (
      <View className="items-center mb-6">
        <View className="flex-row items-center bg-red-50 px-3 py-1 rounded-full border border-red-200 mb-2">
          <View className="w-2 h-2 rounded-full bg-red-500 mr-2" />
          <Text className="text-[11px] font-geist-semibold text-red-700 tracking-[1px] uppercase">
            ACCOUNT SUSPENDED
          </Text>
        </View>
        <Text className="text-[22px] font-hanken-extrabold text-slate-900 text-center mb-2">
          Access Restricted
        </Text>
        <View className="bg-red-50/60 border border-red-200 rounded-2xl p-4 w-full mb-2">
          <Text className="text-[13px] font-hanken text-slate-700 leading-5">
            Your account has been suspended by the building management. Please
            contact the Management Office to restore access.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="items-center mb-6">
      <View className="flex-row items-center bg-amber-50 px-3 py-1 rounded-full border border-amber-200 mb-2">
        <View className="w-2 h-2 rounded-full bg-amber-500 mr-2" />
        <Text className="text-[11px] font-geist-semibold text-amber-800 tracking-[1px] uppercase">
          UNDER MANAGEMENT REVIEW
        </Text>
      </View>
      <Text className="text-[24px] font-hanken-extrabold text-slate-900 text-center mb-1">
        ACCOUNT PENDING
      </Text>
      <Text className="text-[13px] font-geist text-slate-500 text-center px-4 leading-[20px]">
        Resident application for apartment unit{" "}
        <Text className="text-slate-900 font-bold">{apartment || "Unit"}</Text>{" "}
        is currently being reviewed by the building management office.
      </Text>
    </View>
  );
};
