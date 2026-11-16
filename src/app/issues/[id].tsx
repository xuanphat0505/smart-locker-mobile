import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIssueDetail } from "@/hooks/issues";
import {
  IssueStatusBadge,
  IssueTimeline,
  IssueMessageState,
} from "@/components/molecules/issue";
import { getIssueCategoryLabel } from "@/constants/issue";
import { formatDateTime } from "@/utils/format";
import { COLORS, SHADOW } from "@/constants/theme";
import type { IssueDetail } from "@/types/issue.interface";

// Khối nội dung có tiêu đề nhỏ dùng chung cho các phần của màn chi tiết
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View
    className="bg-white rounded-2xl border border-slate-200 p-4 mb-4"
    style={SHADOW.card}
  >
    <Text className="text-[12px] font-geist-semibold text-slate-400 mb-2.5">
      {title}
    </Text>
    {children}
  </View>
);

// Nội dung chi tiết phiếu: tiêu đề, mô tả, ảnh, kết quả xử lý và dòng thời gian
const IssueDetailContent: React.FC<{ issue: IssueDetail }> = ({ issue }) => {
  const metaParts = [
    getIssueCategoryLabel(issue.category),
    issue.lockerId?.code,
    formatDateTime(issue.createdAt),
  ].filter(Boolean);

  return (
    <>
      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-[13px] font-geist-semibold text-slate-400">
            {issue.ticketCode}
          </Text>
          <IssueStatusBadge status={issue.status} />
        </View>
        <Text className="text-[20px] font-hanken-extrabold text-slate-900 mb-1">
          {issue.title}
        </Text>
        <Text className="text-[12px] font-hanken text-slate-500">
          {metaParts.join(" • ")}
        </Text>
      </View>

      {issue.resolutionNote ? (
        <Section title="Resolution">
          <Text className="text-[14px] font-hanken text-slate-800">
            {issue.resolutionNote}
          </Text>
        </Section>
      ) : null}

      <Section title="Description">
        <Text className="text-[14px] font-hanken text-slate-800">
          {issue.description}
        </Text>
        {issue.attachments.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-3"
          >
            {issue.attachments.map((file) => (
              <Image
                key={file.publicId || file.url}
                source={{ uri: file.url }}
                className="w-24 h-24 rounded-xl mr-2 bg-slate-100"
              />
            ))}
          </ScrollView>
        )}
      </Section>

      <Section title="Progress">
        <IssueTimeline entries={issue.timeline} />
      </Section>
    </>
  );
};

// Màn hình chi tiết một phiếu báo lỗi của tôi kèm tiến trình xử lý
export default function IssueDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { issue, isLoading, error, retry } = useIssueDetail(id);

  // Chọn nội dung theo trạng thái: đang tải, lỗi hoặc dữ liệu phiếu
  const renderBody = () => {
    if (issue) return <IssueDetailContent issue={issue} />;
    if (isLoading) {
      return (
        <View className="py-16 items-center">
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      );
    }
    return (
      <IssueMessageState
        icon="cloud-offline-outline"
        title="Could not load this report"
        message={error ?? "Something went wrong. Please try again."}
        actionLabel="Try again"
        onAction={retry}
      />
    );
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      <View className="flex-row items-center px-4 mb-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 mr-3"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="text-[20px] font-hanken-extrabold text-slate-900">
          Report Details
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom + 24, 40),
        }}
      >
        {renderBody()}
      </ScrollView>
    </View>
  );
}
