import React from "react";
import { View, Text } from "react-native";
import { ISSUE_STATUS_META } from "@/constants/issue";
import type { IssueStatus } from "@/types/issue.interface";

interface IssueStatusBadgeProps {
  status: IssueStatus;
}

// Nhãn trạng thái xử lý của phiếu gồm chấm màu và tên trạng thái
export const IssueStatusBadge: React.FC<IssueStatusBadgeProps> = ({
  status,
}) => {
  const meta = ISSUE_STATUS_META[status];

  return (
    <View
      className="flex-row items-center self-start rounded-full px-2.5 py-1"
      style={{ backgroundColor: meta.bg }}
    >
      <View
        className="w-1.5 h-1.5 rounded-full mr-1.5"
        style={{ backgroundColor: meta.dot }}
      />
      <Text
        className="text-[11px] font-geist-semibold"
        style={{ color: meta.text }}
      >
        {meta.label}
      </Text>
    </View>
  );
};
