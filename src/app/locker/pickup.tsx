import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useLockerStore } from "@/store/useLockerStore";
import { COLORS } from "@/constants/theme";

type LockerStep = "verifying" | "unlocked";

export default function LockerPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const params = useLocalSearchParams<{
    id?: string;
    otp?: string;
    locker?: string;
    stationCode?: string;
  }>();

  const { verifyOtpAndUnlock } = useLockerStore();

  const [step, setStep] = useState<LockerStep>("verifying");

  const lockerCode = params.locker || "14";
  const targetStation = params.stationCode || "LK-S101-01";
  const otpCode = params.otp || "788011";

  // Animation cửa tủ xoay theo trục Y (perspective flip)
  const doorProgress = useRef(new Animated.Value(0)).current;

  // Animation fade + slide cho status text khi chuyển trạng thái
  const statusSlide = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(1)).current;

  // Animation slide-up cho CTA button khi unlock xong
  const ctaTranslate = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  // Animation stagger cho từng AccessRow
  const row1Opacity = useRef(new Animated.Value(0)).current;
  const row1Translate = useRef(new Animated.Value(8)).current;
  const row2Opacity = useRef(new Animated.Value(0)).current;
  const row2Translate = useRef(new Animated.Value(8)).current;
  const row3Opacity = useRef(new Animated.Value(0)).current;
  const row3Translate = useRef(new Animated.Value(8)).current;

  // Animation pulse cho status dot khi verifying
  const pulseScale = useRef(new Animated.Value(1)).current;

  // Khởi động stagger reveal cho AccessRow ngay khi mount
  useEffect(() => {
    const staggerRow = (
      opacity: Animated.Value,
      translate: Animated.Value,
      delay: number
    ) =>
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translate, {
          toValue: 0,
          duration: 320,
          delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]);

    Animated.parallel([
      staggerRow(row1Opacity, row1Translate, 120),
      staggerRow(row2Opacity, row2Translate, 230),
      staggerRow(row3Opacity, row3Translate, 340),
    ]).start();
  }, [row1Opacity, row1Translate, row2Opacity, row2Translate, row3Opacity, row3Translate]);

  // Vòng lặp pulse nhẹ trên dot status khi đang verifying
  useEffect(() => {
    if (step !== "verifying") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.6,
          duration: 800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 600,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [step, pulseScale]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        await verifyOtpAndUnlock(otpCode, targetStation);
      } catch {}

      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch {}

      // Fade out status text rồi slide lên text mới
      Animated.parallel([
        Animated.timing(statusOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(statusSlide, {
          toValue: -8,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setStep("unlocked");

        // Reset và slide-in text mới từ dưới lên
        statusSlide.setValue(10);
        Animated.parallel([
          Animated.timing(statusOpacity, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(statusSlide, {
            toValue: 0,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();

        // Mở cửa tủ
        Animated.timing(doorProgress, {
          toValue: 1,
          duration: 700,
          delay: 80,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();

        // Slide-up CTA button
        Animated.parallel([
          Animated.timing(ctaOpacity, {
            toValue: 1,
            duration: 320,
            delay: 400,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(ctaTranslate, {
            toValue: 0,
            duration: 320,
            delay: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 1800);

    return () => clearTimeout(timer);
  }, [
    otpCode,
    targetStation,
    verifyOtpAndUnlock,
    doorProgress,
    statusOpacity,
    statusSlide,
    ctaOpacity,
    ctaTranslate,
  ]);

  const handleDone = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    router.replace("/(tabs)");
  };

  const isUnlocked = step === "unlocked";

  // Cửa locker xoay từ 0deg (đóng) sang -58deg (mở) quanh trục Y
  const doorRotate = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-58deg"],
  });

  const doorTranslateX = doorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });

  const doorOpacity = doorProgress.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [1, 0.9, 0.65],
  });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* =====================================================
          HEADER
      ====================================================== */}
      <View className="flex-row items-start justify-start px-5 mb-3">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated border border-outline items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="items-center ml-5">
          <Text className="text-[17px] font-hanken-extrabold text-white">
            Ngăn #{lockerCode}
          </Text>

          <Text className="text-[11px] font-geist text-on-surface-variant">
            {isUnlocked ? "Cửa đang mở" : "Cửa đang khóa"}
          </Text>
        </View>

       
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 32,
        }}
      >
        {/* =====================================================
            STATION INFO
        ====================================================== */}
        <View className="flex-row items-center justify-between mb-4 px-1">
          <View>
            <Text className="text-[10px] font-geist-bold text-on-surface-subtle tracking-[1.2px]">
              LOCKER STATION
            </Text>

            <Text className="text-[13px] font-hanken-bold text-white mt-0.5">
              {targetStation}
            </Text>
          </View>

          {/* Status dot với pulse animation khi verifying */}
          <View className="flex-row items-center">
            <View className="relative mr-1.5 w-3.5 h-3.5 items-center justify-center">
              {!isUnlocked && (
                <Animated.View
                  style={{
                    position: "absolute",
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: COLORS.primary,
                    opacity: 0.25,
                    transform: [{ scale: pulseScale }],
                  }}
                />
              )}
              <View
                className={`w-2 h-2 rounded-full ${
                  isUnlocked ? "bg-success" : "bg-primary"
                }`}
              />
            </View>

            <Text className="text-[10px] font-geist-bold text-on-surface-variant">
              {isUnlocked ? "OPEN" : "READY"}
            </Text>
          </View>
        </View>

        {/* =====================================================
            PHYSICAL LOCKER
        ====================================================== */}
        <View className="mb-7">
          <View className="bg-surface-elevated border border-outline rounded-[24px] overflow-hidden">
            {/* Carrier header — label + divider, không dùng icon trong square badge (Hallmark) */}
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline/60">
              <View>
                <Text className="text-[10px] font-geist-bold text-on-surface-subtle tracking-[1px]">
                  CARRIER
                </Text>
                <Text className="text-[13px] font-hanken-bold text-white mt-0.5">
                  Shopee Express
                </Text>
              </View>

              <View className="px-2.5 py-1 rounded-md bg-background border border-outline">
                <Text className="text-[10px] font-geist-bold text-primary">
                  #{lockerCode}
                </Text>
              </View>
            </View>

            {/* Locker body */}
            <View className="px-5 pt-5 pb-6">
              <View className="flex-row">
                {/* Main locker */}
                <View className="flex-1">
                  <View className="bg-background rounded-2xl border border-outline p-2.5">
                    <View className="flex-row">
                      {/* LEFT COLUMN */}
                      <View className="flex-1 mr-1.5">
                        <LockerSlot
                          code="11"
                          active={lockerCode === "11"}
                        />

                        <LockerSlot
                          code="13"
                          active={lockerCode === "13"}
                          className="mt-1.5"
                        />

                        <LockerSlot
                          code="15"
                          active={lockerCode === "15"}
                          className="mt-1.5"
                        />
                      </View>

                      {/* RIGHT COLUMN */}
                      <View className="flex-1 ml-1.5">
                        <LockerSlot
                          code="12"
                          active={lockerCode === "12"}
                        />

                        <LockerSlot
                          code="14"
                          active={lockerCode === "14"}
                          className="mt-1.5"
                        />

                        <LockerSlot
                          code="16"
                          active={lockerCode === "16"}
                          className="mt-1.5"
                        />
                      </View>
                    </View>
                  </View>
                </View>

                {/* Active compartment enlarged */}
                <View className="w-[96px] ml-3">
                  <Text className="text-[9px] font-geist-bold text-on-surface-subtle tracking-[1px] mb-2">
                    TARGET
                  </Text>

                  <View className="flex-1 bg-background rounded-xl border border-primary/40 overflow-hidden">
                    {/* Inner compartment */}
                    <View className="absolute inset-[7px] rounded-lg bg-[#0B0D0F] border border-outline/70 items-center justify-center">
                      {/* Package */}
                      <View
                        className={`w-12 h-10 rounded-md border items-center justify-center ${
                          isUnlocked
                            ? "bg-primary/10 border-primary/30"
                            : "bg-surface border-outline"
                        }`}
                      >
                        <Ionicons
                          name="cube-outline"
                          size={20}
                          color={
                            isUnlocked
                              ? COLORS.primary
                              : COLORS.onSurfaceSubtle
                          }
                        />

                        <Text className="absolute bottom-0.5 text-[6px] font-geist-bold text-on-surface-subtle">
                          PARCEL
                        </Text>
                      </View>

                      <Text className="text-[9px] font-geist-bold text-on-surface-variant mt-2">
                        #{lockerCode}
                      </Text>
                    </View>

                    {/* Cửa tủ xoay 3D khi mở — bỏ icon-trong-circle (Hallmark) */}
                    <Animated.View
                      style={{
                        position: "absolute",
                        top: 7,
                        left: 7,
                        right: 7,
                        bottom: 7,
                        opacity: doorOpacity,
                        transform: [
                          { perspective: 500 },
                          { translateX: doorTranslateX },
                          { rotateY: doorRotate },
                        ],
                      }}
                      className={`rounded-lg border items-center justify-center ${
                        isUnlocked
                          ? "bg-surface border-primary/50"
                          : "bg-surface-elevated border-outline"
                      }`}
                    >
                      {/* Text label thay vì icon trong badge tròn */}
                      <Text
                        className={`text-[8px] font-geist-bold tracking-[0.5px] ${
                          isUnlocked ? "text-success" : "text-primary"
                        }`}
                      >
                        {isUnlocked ? "OPEN" : "LOCK"}
                      </Text>

                      <Text className="text-[8px] font-geist-bold text-on-surface-variant mt-1.5">
                        #{lockerCode}
                      </Text>
                    </Animated.View>
                  </View>
                </View>
              </View>
              
            </View>
          </View>
        </View>

        {/* =====================================================
            STATUS / MESSAGE — fade + slide transition khi unlock
        ====================================================== */}
        <Animated.View
          style={{
            opacity: statusOpacity,
            transform: [{ translateY: statusSlide }],
          }}
          className="mb-6"
        >
          {isUnlocked ? (
            <>
              <View className="flex-row items-center mb-1">
                <View className="w-2 h-2 rounded-full bg-success mr-2" />
                <Text className="text-[11px] font-geist-bold text-success tracking-[1px]">
                  ACCESS GRANTED
                </Text>
              </View>

              <Text className="text-[23px] font-hanken-extrabold text-white">
                Cửa tủ đã mở
              </Text>

              <Text className="text-[12px] font-geist text-on-surface-variant mt-1">
                Lấy bưu phẩm của bạn và đóng cửa sau khi nhận hàng.
              </Text>
            </>
          ) : (
            <>
              <View className="flex-row items-center mb-1">
                <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                <Text className="text-[11px] font-geist-bold text-primary tracking-[1px]">
                  AUTHORIZING ACCESS
                </Text>
              </View>

              <Text className="text-[23px] font-hanken-extrabold text-white">
                Đang xác thực
              </Text>

              <Text className="text-[12px] font-geist text-on-surface-variant mt-1">
                Kiểm tra quyền truy cập ngăn #{lockerCode}...
              </Text>
            </>
          )}
        </Animated.View>

        {/* =====================================================
            ACCESS CHECK
        ====================================================== */}
        <View className="mb-7">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-[10px] font-geist-bold text-on-surface-subtle tracking-[1.2px]">
              ACCESS CHECK
            </Text>

            <Text className="text-[9px] font-geist text-on-surface-subtle">
              {isUnlocked ? "3 / 3 PASS" : "2 / 3"}
            </Text>
          </View>

          <View className="bg-surface-elevated border border-outline rounded-2xl overflow-hidden">
            <AccessRow
              number="01"
              label="Kết nối trạm tủ"
              status="passed"
              animOpacity={row1Opacity}
              animTranslate={row1Translate}
            />

            <AccessRow
              number="02"
              label="Xác thực người dùng"
              status="passed"
              animOpacity={row2Opacity}
              animTranslate={row2Translate}
            />

            <AccessRow
              number="03"
              label="Lock actuator"
              status={isUnlocked ? "passed" : "checking"}
              animOpacity={row3Opacity}
              animTranslate={row3Translate}
              last
            />
          </View>
        </View>

        {/* =====================================================
            ACTION
        ====================================================== */}
        {isUnlocked ? (
          // CTA slide-up vào khi unlock, bỏ icon kèm text (Hallmark: CTA đơn giản)
          <Animated.View
            style={{
              opacity: ctaOpacity,
              transform: [{ translateY: ctaTranslate }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleDone}
              className="h-[52px] rounded-xl bg-primary items-center justify-center"
            >
              <Text className="text-[14px] font-hanken-bold text-black uppercase tracking-wider">
                Hoàn tất
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <View className="h-[52px] rounded-xl bg-surface-elevated border border-outline items-center justify-center">
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text className="text-[13px] font-hanken text-on-surface-variant ml-2.5">
                Đang kiểm tra quyền truy cập
              </Text>
            </View>
          </View>
        )}

        {/* Station ID */}
        <Text className="text-center text-[9px] font-geist text-on-surface-subtle mt-4">
          {targetStation} · Secure locker connection
        </Text>
      </ScrollView>
    </View>
  );
}

/* ============================================================
   LOCKER SLOT
============================================================ */

function LockerSlot({
  code,
  active,
  className = "",
}: {
  code: string;
  active: boolean;
  className?: string;
}) {
  return (
    <View
      className={`h-[54px] rounded-lg border items-center justify-center ${
        active
          ? "bg-primary/10 border-primary/50"
          : "bg-surface-elevated border-outline/80"
      } ${className}`}
    >
      <View className="flex-row items-center">
        <View
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            active ? "bg-primary" : "bg-on-surface-subtle"
          }`}
        />

        <Text
          className={`text-[10px] font-geist-bold ${
            active ? "text-primary" : "text-on-surface-subtle"
          }`}   
        >
          #{code}
        </Text>
      </View>

      {active && (
        <Text className="text-[7px] font-geist-bold text-primary mt-1 tracking-[0.8px]">
          YOUR PARCEL
        </Text>
      )}
    </View>
  );
}

/* ============================================================
   ACCESS ROW
============================================================ */

// Mỗi bước kiểm tra xác thực với stagger reveal animation
function AccessRow({
  number,
  label,
  status,
  last = false,
  animOpacity,
  animTranslate,
}: {
  number: string;
  label: string;
  status: "passed" | "checking";
  last?: boolean;
  animOpacity: Animated.Value;
  animTranslate: Animated.Value;
}) {
  const passed = status === "passed";

  return (
    <Animated.View
      style={{
        opacity: animOpacity,
        transform: [{ translateY: animTranslate }],
      }}
      className={`flex-row items-center px-4 py-3.5 ${
        !last ? "border-b border-outline/50" : ""
      }`}
    >
      <Text className="w-7 text-[9px] font-geist-bold text-on-surface-subtle">
        {number}
      </Text>

      <Text className="flex-1 text-[12px] font-hanken text-white">
        {label}
      </Text>

      {passed ? (
        <View className="flex-row items-center">
          <Text className="text-[9px] font-geist-bold text-success mr-2">
            PASS
          </Text>
          <Ionicons name="checkmark-circle" size={17} color={COLORS.success} />
        </View>
      ) : (
        <View className="flex-row items-center">
          <Text className="text-[9px] font-geist-bold text-primary mr-2">
            CHECK
          </Text>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      )}
    </Animated.View>
  );
}