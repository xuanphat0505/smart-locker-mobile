import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { IssueStatusBadge } from "./IssueStatusBadge";
import { getIssueCategoryLabel } from "@/constants/issue";
import { formatDate } from "@/utils/format";
import { COLORS, SHADOW } from "@/constants/theme";
import type { IssueSummary } from "@/types/issue.interface";

interface IssueCardProps {
  issue: IssueSummary;
  onPress: (issue: IssueSummary) => void;
}

// Thẻ tóm tắt một phiếu trong danh sách: mã phiếu, tiêu đề, nhóm, trạm tủ và ngày gửi
const IssueCardComponent: React.FC<IssueCardProps> = ({ issue, onPress }) => {
  const metaParts = [
    getIssueCategoryLabel(issue.category),
    issue.lockerId?.code,
    formatDate(issue.createdAt),
  ].filter(Boolean);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress(issue)}
      className="bg-white rounded-2xl border border-slate-200 p-4 mb-3"
      style={SHADOW.card}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-[12px] font-geist-semibold text-slate-400">
          {issue.ticketCode}
        </Text>
        <IssueStatusBadge status={issue.status} />
      </View>

      <Text
        numberOfLines={2}
        className="text-[15px] font-hanken-bold text-slate-900 mb-1.5"
      >
        {issue.title}
      </Text>

      <View className="flex-row items-center justify-between">
        <Text
          numberOfLines={1}
          className="flex-1 text-[12px] font-hanken text-slate-500 mr-2"
        >
          {metaParts.join(" • ")}
        </Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={COLORS.onSurfaceSubtle}
        />
      </View>
    </TouchableOpacity>
  );
};

export const IssueCard = React.memo(IssueCardComponent);
