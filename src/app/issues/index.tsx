import React, { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { safeSelection } from "@/utils/haptics";
import { useMyIssues } from "@/hooks/issues";
import { LoadMoreFooter } from "@/components/molecules/common";
import {
  IssueCard,
  IssueMessageState,
} from "@/components/molecules/issue";
import { ISSUE_FILTERS } from "@/constants/issue";
import { COLORS, SHADOW } from "@/constants/theme";
import type { IssueStatus, IssueSummary } from "@/types/issue.interface";

type IssueFilterId = (typeof ISSUE_FILTERS)[number]["id"];

// Màn hình danh sách phiếu báo lỗi của tôi, lọc theo trạng thái và mở chi tiết từng phiếu
export default function MyIssuesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<IssueFilterId>("ALL");
  const status: IssueStatus | undefined =
    activeFilter === "ALL" ? undefined : activeFilter;

  const {
    issues,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh,
    reload,
    loadMore,
  } = useMyIssues(status);

  // Bỏ qua lần focus đầu vì hook đã tự tải, chỉ tải lại ngầm khi quay về từ màn hình khác
  // reload đi qua ref để đổi bộ lọc không kích hoạt thêm một lượt tải thừa
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  const isFirstFocusRef = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocusRef.current) {
        isFirstFocusRef.current = false;
        return;
      }
      reloadRef.current();
    }, []),
  );

  // Chuyển tab lọc trạng thái
  const handleFilterChange = (filter: IssueFilterId) => {
    safeSelection();
    setActiveFilter(filter);
  };

  // Mở chi tiết một phiếu
  const handleOpenIssue = useCallback(
    (issue: IssueSummary) => {
      router.push({ pathname: "/issues/[id]", params: { id: issue._id } });
    },
    [router],
  );

  // Mở biểu mẫu gửi phiếu mới
  const handleCreateIssue = useCallback(() => {
    router.push("/issues/new");
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: IssueSummary }) => (
      <IssueCard issue={item} onPress={handleOpenIssue} />
    ),
    [handleOpenIssue],
  );

  // Chọn nội dung hiển thị khi danh sách rỗng: đang tải, lỗi hoặc chưa có phiếu nào
  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View className="py-16 items-center">
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      );
    }
    if (error) {
      return (
        <IssueMessageState
          icon="cloud-offline-outline"
          title="Could not load reports"
          message={error}
          actionLabel="Try again"
          onAction={reload}
        />
      );
    }
    return (
      <IssueMessageState
        icon="flag-outline"
        title="No reports yet"
        message="Problems you report about lockers, OTP or parcels will show up here with their progress."
        actionLabel="Report an issue"
        onAction={handleCreateIssue}
      />
    );
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header: nút quay lại, tiêu đề và nút tạo phiếu mới */}
      <View className="flex-row items-center px-4 mb-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 mr-3"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="flex-1 text-[20px] font-hanken-extrabold text-slate-900">
          My Reports
        </Text>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleCreateIssue}
          className="w-10 h-10 rounded-full bg-primary items-center justify-center"
        >
          <Ionicons name="add" size={22} color={COLORS.onPrimary} />
        </TouchableOpacity>
      </View>

      {/* Thanh lọc trạng thái */}
      <View className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {ISSUE_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <TouchableOpacity
                key={filter.id}
                activeOpacity={0.8}
                onPress={() => handleFilterChange(filter.id)}
                className={`rounded-full px-4 py-2 mr-2 border ${
                  isActive
                    ? "bg-primary border-primary"
                    : "bg-white border-slate-200"
                }`}
                style={isActive ? SHADOW.tactile : SHADOW.card}
              >
                <Text
                  className={`text-[12px] font-hanken-bold ${
                    isActive ? "text-white" : "text-slate-700"
                  }`}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={issues}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={<LoadMoreFooter visible={isLoadingMore} />}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom + 24, 40),
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      />
    </View>
  );
}
