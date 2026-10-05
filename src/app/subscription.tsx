import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  AppState,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { paymentApi } from "@/apis/paymentApi";
import {
  SubscriptionStatusCard,
  SubscriptionBenefitsList,
} from "@/components/molecules/subscription";

// Màn hình trung tâm quản lý và đăng ký gói cư dân Citibox Pass với bảng so sánh trực quan
export default function SubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, fetchProfile } = useAuthStore();

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isSubscribing, setIsSubscribing] = useState<boolean>(false);

  const isActive =
    user?.subscriptionStatus === "ACTIVE" &&
    Boolean(user?.subscriptionExpiresAt) &&
    new Date(user.subscriptionExpiresAt!).getTime() > Date.now();

  // Tải lại thông tin hồ sơ và trạng thái gói tháng
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    await fetchProfile();
    setRefreshing(false);
  }, [fetchProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Tự động đồng bộ lại hồ sơ khi người dùng quay lại ứng dụng từ ngân hàng hoặc trình duyệt
  useEffect(() => {
    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active") {
          fetchProfile();
        }
      },
    );

    return () => {
      appStateSubscription.remove();
    };
  }, [fetchProfile]);

  // Khởi tạo phiên thanh toán SePay và mở trực tiếp Cổng thanh toán trực tuyến
  const handleCreateSubscriptionIntent = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    setIsSubscribing(true);
    try {
      const res = await paymentApi.createSubscriptionIntent({
        buildingId: user?.buildingId,
      });

      if (res.paymentUrl) {
        // Mở trực tiếp Cổng thanh toán SePay Checkout trên ứng dụng Google Chrome độc lập
        const canOpen = await Linking.canOpenURL(res.paymentUrl);
        if (canOpen) {
          await Linking.openURL(res.paymentUrl);
        } else {
          Alert.alert("Error", "Device cannot open browser link");
        }
      } else {
        Alert.alert("Error", "SePay payment link not found");
      }
    } catch (err: any) {
      Alert.alert(
        "Initialization Error",
        err?.response?.data?.message ||
          "Failed to initialize subscription checkout session",
      );
    } finally {
      setIsSubscribing(false);
    }
  };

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
          <Ionicons name="chevron-back" size={20} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-[17px] font-hanken-extrabold text-slate-900">
          Citibox Pass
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
            tintColor="#0F172A"
          />
        }
      >
        {/* Thẻ trạng thái gói Citibox Pass */}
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
            30,000 VND{" "}
            <Text className="text-[11px] font-geist text-slate-400">
              / 30 days
            </Text>
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleCreateSubscriptionIntent}
          disabled={isSubscribing}
          className={`px-5 py-3 rounded-2xl flex-row items-center justify-center shadow-sm bg-slate-900`}
        >
          <Ionicons
            name={isActive ? "refresh-outline" : "arrow-forward"}
            size={16}
            color="#FFFFFF"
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
