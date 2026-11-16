import React from "react";
import { View, Text } from "react-native";
import { ISSUE_STATUS_META } from "@/constants/issue";
import { formatDateTime } from "@/utils/format";
import type { IssueTimelineEntry } from "@/types/issue.interface";

interface IssueTimelineProps {
  entries: IssueTimelineEntry[];
}

// Dòng thời gian xử lý phiếu, mục mới nhất nằm trên cùng và được nhấn màu theo trạng thái
export const IssueTimeline: React.FC<IssueTimelineProps> = ({ entries }) => {
  const ordered = [...entries].reverse();

  return (
    <View>
      {ordered.map((entry, index) => {
        const isLast = index === ordered.length - 1;
        const dotColor = entry.toStatus
          ? ISSUE_STATUS_META[entry.toStatus].dot
          : "#CBD5E1";

        return (
          <View key={`${entry.at}-${index}`} className="flex-row">
            <View className="items-center mr-3 w-3">
              <View
                className="w-3 h-3 rounded-full mt-1"
                style={{ backgroundColor: dotColor }}
              />
              {!isLast && <View className="w-px flex-1 bg-slate-200 my-1" />}
            </View>

            <View className={`flex-1 ${isLast ? "" : "pb-5"}`}>
              <Text className="text-[13px] font-hanken-bold text-slate-900">
                {entry.toStatus
                  ? ISSUE_STATUS_META[entry.toStatus].label
                  : "Update"}
              </Text>
              {!!entry.note && (
                <Text className="text-[13px] font-hanken text-slate-600 mt-0.5">
                  {entry.note}
                </Text>
              )}
              <Text className="text-[11px] font-hanken text-slate-400 mt-1">
                {entry.actorName} • {formatDateTime(entry.at)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};
