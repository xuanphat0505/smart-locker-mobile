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
        <View className="flex-row items-center bg-[#10B981]/20 px-3 py-1 rounded-full border border-[#10B981]/40 mb-2">
          <View className="w-2 h-2 rounded-full bg-[#10B981] mr-2" />
          <Text className="text-[11px] font-geist-semibold text-[#10B981] tracking-[1px] uppercase">
            ĐÃ PHÊ DUYỆT THÀNH CÔNG
          </Text>
        </View>
        <Text className="text-[24px] font-hanken-extrabold text-white text-center mb-1">
          ACCESS GRANTED
        </Text>
        <Text className="text-[13px] font-geist text-[#94A3B8] text-center">
          Quyền mở khóa tủ đã được kích hoạt. Đang đưa bạn vào trang chủ...
        </Text>
      </View>
    );
  }

  if (status === "REJECTED") {
    return (
      <View className="items-center mb-6">
        <View className="flex-row items-center bg-[#EF4444]/20 px-3 py-1 rounded-full border border-[#EF4444]/40 mb-2">
          <View className="w-2 h-2 rounded-full bg-[#EF4444] mr-2" />
          <Text className="text-[11px] font-geist-semibold text-[#EF4444] tracking-[1px] uppercase">
            HỒ SƠ BỊ TỪ CHỐI
          </Text>
        </View>
        <Text className="text-[22px] font-hanken-extrabold text-white text-center mb-2">
          Yêu Cầu Thẩm Định Lại
        </Text>
        <View className="bg-[#181B22] border border-[#EF4444]/30 rounded-[14px] p-3.5 w-full mb-2">
          <Text className="text-[11px] font-geist text-[#EF4444] uppercase tracking-[0.5px] mb-1">
            LÝ DO TỪ BAN QUẢN LÝ:
          </Text>
          <Text className="text-[13px] font-hanken text-[#CBD5E1]">
            {rejectedReason ||
              "Thông tin số căn hộ chưa trùng khớp với hợp đồng lưu trữ của Ban Quản Lý tòa nhà. Vui lòng liên hệ lễ tân sảnh."}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="items-center mb-6">
      <View className="flex-row items-center bg-[#FF6B00]/15 px-3 py-1 rounded-full border border-[#FF6B00]/40 mb-2">
        <View className="w-2 h-2 rounded-full bg-[#FF6B00] mr-2 shadow-sm" />
        <Text className="text-[11px] font-geist-semibold text-[#FF8533] tracking-[1px] uppercase">
          ĐANG CHỜ BQL XÉT DUYỆT
        </Text>
      </View>
      <Text className="text-[24px] font-hanken-extrabold text-white text-center mb-1">
        ACCOUNT PENDING
      </Text>
      <Text className="text-[13px] font-geist text-[#94A3B8] text-center px-4 leading-[20px]">
        Hồ sơ cư dân căn hộ{" "}
        <Text className="text-white font-bold">{apartment || "A1204"}</Text>{" "}
        đang được Ban Quản Lý thẩm định danh tính...
      </Text>
    </View>
  );
};
