import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { useShallow } from "zustand/react/shallow";
import { isPassActive } from "@/utils/profile";
import { formatCurrency } from "@/utils/format";
import {
  useSubscriptionPayment,
  usePricingPolicy,
} from "@/hooks/payment";
import { useRefreshOnForeground } from "@/hooks/ui";
import {
  SubscriptionStatusCard,
  SubscriptionBenefitsList,
} from "@/components/molecules/subscription";
import { COLORS } from "@/constants/theme";

// Màn hình trung tâm quản lý và đăng ký gói cư dân Parcelyn Pass với bảng so sánh trực quan
export default function SubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user,
    fetchProfile,
  } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      fetchProfile: state.fetchProfile,
    })),
  );
  const { policy } = usePricingPolicy();

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { isSubscribing, subscribe } = useSubscriptionPayment(user?.buildingId);

  const isActive = isPassActive(user);

  // Tải lại thông tin hồ sơ và trạng thái gói tháng
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    await fetchProfile();
    setRefreshing(false);
  }, [fetchProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Tự động đồng bộ lại hồ sơ khi người dùng quay lại ứng dụng từ ngân hàng hoặc trình duyệt
  useRefreshOnForeground(fetchProfile);

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh điều hướng đỉnh */}
      <View className="flex-row items-center justify-between px-5 mb-3">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-slate-900">
          Parcelyn Pass
        </Text>

        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Thẻ trạng thái gói Parcelyn Pass */}
        <SubscriptionStatusCard
          isActive={isActive}
          expiresAt={user?.subscriptionExpiresAt}
        />

        {/* Bảng so sánh quyền lợi và phân tích kinh tế */}
        <SubscriptionBenefitsList />

      </ScrollView>

      {/* Thanh hành động cố định ở đáy màn hình (Sticky Bottom CTA Bar) */}
      <View
        className="bg-white border-t border-slate-100 px-5 pt-3 flex-row items-center justify-between"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View>
          <Text className="text-[10px] font-geist-bold text-slate-400 uppercase tracking-wider">
            RESIDENT PASS
          </Text>
          <Text className="text-[17px] font-hanken-extrabold text-slate-900">
            {formatCurrency(policy.monthlySubscriptionFee)}{" "}
            <Text className="text-[11px] font-geist text-slate-400">
              / 30 days
            </Text>
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => subscribe()}
          disabled={isSubscribing}
          className={`px-5 py-3 rounded-2xl flex-row items-center justify-center shadow-sm bg-slate-900`}
        >
          <Ionicons
            name={isActive ? "refresh-outline" : "arrow-forward"}
            size={16}
            color={COLORS.onPrimary}
          />
          <Text className="text-[13px] font-hanken-extrabold text-white ml-1.5">
            {isSubscribing
              ? "Processing..."
              : isActive
                ? "Renew Pass"
                : "Subscribe Now"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
