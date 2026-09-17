import React, { useEffect, useRef, useState, useCallback } from "react";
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
import { COLORS, SHADOW } from "@/constants/theme";
import {
  useLockerHardwareSocket,
  HardwareStatusPayload,
} from "@/hooks/useLockerHardwareSocket";

type LockerStep = "verifying" | "unlocked" | "error";
type AccessRowStatus = "passed" | "checking" | "failed" | "waiting" | "blocked";

// Màn hình xử lý mở tủ nhận hàng thông minh với luồng xác thực và hiệu ứng mô phỏng khoang tủ 3D
export default function LockerPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const autoFinishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const params = useLocalSearchParams<{
    id?: string;
    otp?: string;
    locker?: string;
    box?: string;
    stationCode?: string;
  }>();

  const { verifyOtpAndUnlock, checkStationHealth, shipments } = useLockerStore();

  const [step, setStep] = useState<LockerStep>("verifying");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [stationCheck, setStationCheck] = useState<AccessRowStatus>("checking");
  const [authCheck, setAuthCheck] = useState<AccessRowStatus>("waiting");
  const [actuatorCheck, setActuatorCheck] = useState<AccessRowStatus>("waiting");
  const [stationLatency, setStationLatency] = useState<number | null>(null);

  // Dọn dẹp timer khi rời màn hình
  useEffect(() => {
    return () => {
      if (autoFinishTimerRef.current) {
        clearTimeout(autoFinishTimerRef.current);
      }
    };
  }, []);

  const currentShipment = shipments.find((s) => s.id === params.id);
  const lockerCode = params.locker || params.box || currentShipment?.lockerCode || "14";
  const targetStation = params.stationCode || currentShipment?.stationCode || "LK-S101-01";
  const otpCode = params.otp || currentShipment?.otpCode || "788011";

  // Hoạt ảnh cửa tủ xoay theo trục Y theo phối cảnh 3D
  const doorProgress = useRef(new Animated.Value(0)).current;

  // Hoạt ảnh chuyển đổi độ mờ và vị trí trượt của văn bản trạng thái
  const statusSlide = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(1)).current;

  // Hoạt ảnh trượt lên mượt mà của nút hoàn tất nhận hàng
  const ctaTranslate = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  // Hoạt ảnh xuất hiện tuần tự cho các dòng kiểm tra bảo mật
  const row1Opacity = useRef(new Animated.Value(0)).current;
  const row1Translate = useRef(new Animated.Value(8)).current;
  const row2Opacity = useRef(new Animated.Value(0)).current;
  const row2Translate = useRef(new Animated.Value(8)).current;
  const row3Opacity = useRef(new Animated.Value(0)).current;
  const row3Translate = useRef(new Animated.Value(8)).current;

  // Hoạt ảnh xung nhịp cho chấm trạng thái kết nối
  const pulseScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Tạo hiệu ứng xuất hiện tuần tự cho các dòng kiểm tra bảo mật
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

  // Thực hiện gọi API xác thực mã OTP và kích hoạt chuỗi hoạt ảnh mở cửa tủ theo từng nhịp tuần tự
  const handleVerifyAndUnlock = useCallback(async () => {
    setStep("verifying");
    setErrorMessage("");
    setStationCheck("checking");
    setAuthCheck("waiting");
    setActuatorCheck("waiting");

    doorProgress.setValue(0);
    statusOpacity.setValue(1);
    statusSlide.setValue(0);
    ctaOpacity.setValue(0);
    ctaTranslate.setValue(24);

    try {
      if (!otpCode) {
        setStationCheck("failed");
        setAuthCheck("blocked");
        setActuatorCheck("blocked");
        throw new Error("Missing pickup OTP code");
      }

      // Nhịp 1: Kiểm tra tình trạng kết nối phần cứng thời gian thực của trạm tủ
      const health = await checkStationHealth(targetStation);
      if (!health.isOnline) {
        setStationCheck("failed");
        setAuthCheck("blocked");
        setActuatorCheck("blocked");
        throw new Error(
          `Locker station ${targetStation} is currently offline or unreachable. Please check the hardware connection.`
        );
      }
      if (typeof health.latencySeconds === "number") {
        setStationLatency(health.latencySeconds);
      }

      // Nhịp 2: Xác thực mã OTP và kích hoạt nhả chốt khóa Solenoid
      const res = await verifyOtpAndUnlock(otpCode, targetStation);
      if (!res) {
        setStationCheck("failed");
        setAuthCheck("blocked");
        setActuatorCheck("blocked");
        throw new Error("Invalid OTP code or parcel has already been collected");
      }

      // Bước 01 thành công: Solenoid Actuator Release
      setStationCheck("passed");
      setAuthCheck("checking");
      setActuatorCheck("waiting");

      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch {}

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

        Animated.timing(doorProgress, {
          toValue: 1,
          duration: 700,
          delay: 80,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();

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
    } catch (err: any) {
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Error
        );
      } catch {}

      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Invalid OTP code or parcel has already been collected";
      setErrorMessage(msg);
      setStep("error");
    }
  }, [
    otpCode,
    targetStation,
    checkStationHealth,
    verifyOtpAndUnlock,
    doorProgress,
    statusOpacity,
    statusSlide,
    ctaOpacity,
    ctaTranslate,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleVerifyAndUnlock();
    }, 1800);

    return () => clearTimeout(timer);
  }, [handleVerifyAndUnlock]);

  // Xử lý sự kiện khi người dùng hoàn tất nhận hàng và quay trở về màn hình chính
  const handleDone = useCallback(() => {
    if (autoFinishTimerRef.current) {
      clearTimeout(autoFinishTimerRef.current);
      autoFinishTimerRef.current = null;
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    router.replace("/(tabs)");
  }, [router]);

  // Xử lý sự kiện cảm biến từ phần cứng ESP32 gửi lên qua Socket.IO thời gian thực
  const handleHardwareEvent = useCallback(
    (data: HardwareStatusPayload) => {
      const event = (data.event || "").toUpperCase();
      const doorStatus = (data.doorStatus || "").toUpperCase();
      const hasItem = Boolean(data.hasItem);

      // Chỉ xử lý các bước cảm biến sau khi chốt đã mở
      if (step !== "unlocked") return;

      // Bước 02: Cư dân nhấc gói hàng ra ngoài (Cảm biến quang IR báo ngăn tủ trống)
      if (event === "ITEM_REMOVED" || (!hasItem && event !== "ITEM_DETECTED")) {
        setAuthCheck("passed");
        setActuatorCheck((prev) => (prev === "passed" ? "passed" : "checking"));
      }

      // Nếu cư dân lại đặt hàng vào ngăn tủ
      if (event === "ITEM_DETECTED" || hasItem) {
        setAuthCheck("checking");
        if (autoFinishTimerRef.current) {
          clearTimeout(autoFinishTimerRef.current);
          autoFinishTimerRef.current = null;
        }
      }

      // Bước 03: Cư dân đóng cửa lại an toàn sau khi đã lấy kiện hàng ra
      if (
        (event === "DOOR_CLOSED" || doorStatus === "CLOSED") &&
        !hasItem
      ) {
        setAuthCheck("passed");
        setActuatorCheck("passed");

        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}

        // Tự động hoàn tất và chuyển về trang chủ sau 1.5 giây
        if (!autoFinishTimerRef.current) {
          autoFinishTimerRef.current = setTimeout(() => {
            handleDone();
          }, 1500);
        }
      }
    },
    [step, handleDone],
  );

  // Kết nối socket lắng nghe sự kiện trạm tủ thời gian thực
  useLockerHardwareSocket({
    lockerCode: targetStation,
    boxNumber: lockerCode,
    onHardwareEvent: handleHardwareEvent,
  });

  const isUnlocked = step === "unlocked";
  const isError = step === "error";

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
    outputRange: [1, 0.95, 0.75],
  });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header đỉnh: Nút quay lại và tiêu đề ngăn tủ */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200"
        >
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-[17px] font-hanken-extrabold text-slate-900">
            Locker #{lockerCode}
          </Text>

          <Text className="text-[11px] font-geist text-slate-500">
            {isUnlocked ? "Door unlocked" : isError ? "Unlock failed" : "Door locked"}
          </Text>
        </View>

        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 36,
        }}
      >
        {/* Thông tin mã trạm tủ và trạng thái kết nối */}
        <View className="flex-row items-center justify-between mb-4 px-1">
          <View>
            <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
              LOCKER STATION
            </Text>

            <Text className="text-[14px] font-hanken-bold text-slate-900 mt-0.5">
              {targetStation}
            </Text>
          </View>

          <View className="flex-row items-center bg-white px-3 py-1.5 rounded-full border border-slate-200/80">
            <View className="relative mr-1.5 w-3 h-3 items-center justify-center">
              {step === "verifying" && (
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
                  isUnlocked
                    ? "bg-emerald-500"
                    : isError
                    ? "bg-rose-500"
                    : "bg-primary"
                }`}
              />
            </View>

            <Text
              className={`text-[10px] font-geist-bold ${
                isUnlocked
                  ? "text-emerald-600"
                  : isError
                  ? "text-rose-600"
                  : "text-primary"
              }`}
            >
              {isUnlocked ? "OPEN" : isError ? "ERROR" : "READY"}
            </Text>
          </View>
        </View>

        {/* Khối mô phỏng trạm tủ thực tế và khoang mục tiêu 3D */}
        <View
          className="bg-white rounded-[26px] border border-slate-100 p-4 mb-6"
          style={SHADOW.card}
        >
          {/* Thông tin đơn vị vận chuyển */}
          <View className="flex-row items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100">
            <View>
              <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
                CARRIER
              </Text>
              <Text className="text-[14px] font-hanken-bold text-slate-900 mt-0.5">
                Shopee Express
              </Text>
            </View>

            <View className="px-3 py-1 rounded-full bg-blue-50 border border-blue-100">
              <Text className="text-[11px] font-geist-bold text-primary">
                Locker #{lockerCode}
              </Text>
            </View>
          </View>

          {/* Sơ đồ trực quan */}
          <View className="flex-row">
            {/* Sơ đồ 2D trạm tủ */}
            <View className="flex-1">
              <View className="flex-row">
                {/* Cột trái: 11, 13, 15 */}
                <View className="flex-1 mr-1.5">
                  <LockerSlot code="11" active={lockerCode === "11"} />
                  <LockerSlot code="13" active={lockerCode === "13"} className="mt-1.5" />
                  <LockerSlot code="15" active={lockerCode === "15"} className="mt-1.5" />
                </View>

                {/* Cột phải: 12, 14, 16 */}
                <View className="flex-1 ml-1.5">
                  <LockerSlot code="12" active={lockerCode === "12"} />
                  <LockerSlot code="14" active={lockerCode === "14"} className="mt-1.5" />
                  <LockerSlot code="16" active={lockerCode === "16"} className="mt-1.5" />
                </View>
              </View>
            </View>

            {/* Khoang mục tiêu mô phỏng 3D */}
            <View className="w-[104px] ml-3">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-[9px] font-geist-bold text-slate-400 tracking-[1px]">
                  TARGET
                </Text>
                <Text className="text-[9px] font-geist-bold text-primary">
                  #{lockerCode}
                </Text>
              </View>

              <View className="flex-1 min-h-[160px] rounded-2xl bg-slate-900 border border-slate-700/60 p-2 items-center justify-center relative overflow-hidden">
                {/* Khoang bên trong chứa gói hàng */}
                <View className="items-center justify-center">
                  <View
                    className={`w-14 h-12 rounded-xl border items-center justify-center ${
                      authCheck === "passed"
                        ? "bg-emerald-500/15 border-emerald-400/40 border-dashed"
                        : isUnlocked
                        ? "bg-blue-500/20 border-blue-400/50"
                        : "bg-slate-800 border-slate-700"
                    }`}
                  >
                    <Ionicons
                      name={authCheck === "passed" ? "checkmark-circle" : "cube-outline"}
                      size={22}
                      color={authCheck === "passed" ? COLORS.success : isUnlocked ? "#60A5FA" : "#94A3B8"}
                    />
                    <Text
                      className={`text-[7px] font-geist-bold mt-0.5 ${
                        authCheck === "passed" ? "text-emerald-400" : "text-slate-300"
                      }`}
                    >
                      {authCheck === "passed" ? "RETRIEVED" : "PARCEL"}
                    </Text>
                  </View>
                  <Text className="text-[10px] font-geist-bold text-slate-400 mt-2">
                    Locker #{lockerCode}
                  </Text>
                </View>

                {/* Cánh cửa tủ xoay theo phối cảnh 3D tách biệt khỏi NativeWind styling */}
                <Animated.View
                  style={{
                    position: "absolute",
                    top: 6,
                    left: 6,
                    right: 6,
                    bottom: 6,
                    opacity: doorOpacity,
                    transform: [
                      { perspective: 500 },
                      { translateX: doorTranslateX },
                      { rotateY: doorRotate },
                    ],
                  }}
                >
                  <View
                    className={`w-full h-full rounded-xl border items-center justify-center ${
                      isUnlocked
                        ? "bg-white border-2 border-primary"
                        : "bg-slate-100 border border-slate-300"
                    }`}
                  >
                    <View
                      className={`px-2 py-0.5 rounded-full ${
                        isUnlocked
                          ? "bg-emerald-50"
                          : isError
                          ? "bg-rose-50"
                          : "bg-blue-50"
                      }`}
                    >
                      <Text
                        className={`text-[8px] font-geist-bold tracking-[0.5px] ${
                          isUnlocked
                            ? "text-emerald-600"
                            : isError
                            ? "text-rose-600"
                            : "text-primary"
                        }`}
                      >
                        {isUnlocked ? "OPEN" : isError ? "FAILED" : "LOCKED"}
                      </Text>
                    </View>

                    <Text className="text-[12px] font-hanken-extrabold text-slate-900 mt-1.5">
                      #{lockerCode}
                    </Text>
                  </View>
                </Animated.View>
              </View>
            </View>
          </View>
        </View>

        {/* Khối thông điệp trạng thái mở khóa với hoạt ảnh chuyển động */}
        <Animated.View
          style={{
            opacity: statusOpacity,
            transform: [{ translateY: statusSlide }],
          }}
        >
          <View className="mb-6 px-1">
            {isUnlocked ? (
              <>
                <View className="flex-row items-center mb-1.5">
                  <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                  <Text className="text-[11px] font-geist-bold text-emerald-600 tracking-[1.2px]">
                    {actuatorCheck === "passed"
                      ? "PICKUP COMPLETED"
                      : authCheck === "passed"
                      ? "PACKAGE RETRIEVED"
                      : "SOLENOID UNLOCKED"}
                  </Text>
                </View>

                <Text className="text-[24px] font-hanken-extrabold text-slate-900">
                  {actuatorCheck === "passed"
                    ? "Locker Locked Safely"
                    : authCheck === "passed"
                    ? "Parcel Retrieved"
                    : "Locker Door Opened"}
                </Text>

                <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
                  {actuatorCheck === "passed"
                    ? "Door closed securely. Pickup completed!"
                    : authCheck === "passed"
                    ? "Package retrieved. Please push door firmly to lock."
                    : "Latch released. Pull door open and take your package out."}
                </Text>
              </>
            ) : isError ? (
              <>
                <View className="flex-row items-center mb-1.5">
                  <View className="w-2 h-2 rounded-full bg-rose-500 mr-2" />
                  <Text className="text-[11px] font-geist-bold text-rose-600 tracking-[1.2px]">
                    {stationCheck === "failed"
                      ? "STATION OFFLINE"
                      : authCheck === "failed"
                      ? "AUTHENTICATION FAILED"
                      : "UNLOCK FAILED"}
                  </Text>
                </View>

                <Text className="text-[24px] font-hanken-extrabold text-slate-900">
                  {stationCheck === "failed"
                    ? "Station Connection Failed"
                    : authCheck === "failed"
                    ? "Invalid Access Code"
                    : "Unlock Failed"}
                </Text>

                <Text className="text-[13px] font-geist text-rose-600 mt-1 leading-[18px]">
                  {errorMessage ||
                    (stationCheck === "failed"
                      ? `Locker station ${targetStation} is currently offline or unreachable. Please check the hardware connection.`
                      : "Invalid OTP code or parcel has already been collected.")}
                </Text>
              </>
            ) : (
              <>
                <View className="flex-row items-center mb-1.5">
                  <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                  <Text className="text-[11px] font-geist-bold text-primary tracking-[1.2px]">
                    AUTHORIZING ACCESS
                  </Text>
                </View>

                <Text className="text-[24px] font-hanken-extrabold text-slate-900">
                  Verifying Access
                </Text>

                <Text className="text-[13px] font-geist text-slate-600 mt-1 leading-[18px]">
                  Verifying access rights and unlocking locker #{lockerCode}...
                </Text>
              </>
            )}
          </View>
        </Animated.View>

        {/* Danh sách các bước kiểm tra xác thực an toàn */}
        <View className="mb-7">
          <View className="flex-row items-center justify-between mb-3 px-1">
            <Text className="text-[10px] font-geist-bold text-slate-400 tracking-[1.2px]">
              HARDWARE PICKUP PROGRESS
            </Text>

            <Text className="text-[11px] font-geist-bold text-slate-500">
              {actuatorCheck === "passed"
                ? "3 / 3 PASS"
                : authCheck === "passed"
                ? "2 / 3 PASS"
                : stationCheck === "passed"
                ? "1 / 3 PASS"
                : isError
                ? "FAILED"
                : "0 / 3"}
            </Text>
          </View>

          <View
            className="bg-white border border-slate-100 rounded-[22px] overflow-hidden"
            style={SHADOW.card}
          >
            <AccessRow
              number="01"
              label={
                stationCheck === "passed" && stationLatency !== null
                  ? `Solenoid Actuator Release (${stationLatency}s)`
                  : "Solenoid Actuator Release"
              }
              status={stationCheck}
              animOpacity={row1Opacity}
              animTranslate={row1Translate}
            />

            <AccessRow
              number="02"
              label="Package Retrieval"
              status={authCheck}
              animOpacity={row2Opacity}
              animTranslate={row2Translate}
            />

            <AccessRow
              number="03"
              label="Close Door & Lock Safely"
              status={actuatorCheck}
              animOpacity={row3Opacity}
              animTranslate={row3Translate}
              last
            />
          </View>
        </View>

        {/* Khối nút hành động hoàn tất hoặc trạng thái chờ hoặc thử lại */}
        {isUnlocked ? (
          <Animated.View
            style={{
              opacity: ctaOpacity,
              transform: [{ translateY: ctaTranslate }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleDone}
              className="h-[54px] rounded-full bg-primary items-center justify-center flex-row"
              style={SHADOW.tactile}
            >
              <Ionicons
                name={actuatorCheck === "passed" ? "checkmark-done" : "checkmark"}
                size={18}
                color="#FFFFFF"
                className="mr-1.5"
              />
              <Text className="text-[15px] font-hanken-extrabold text-white tracking-wide ml-1.5">
                {actuatorCheck === "passed"
                  ? "Pickup Completed"
                  : authCheck === "passed"
                  ? "Close Door or Tap to Finish"
                  : "Collected & Done"}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ) : isError ? (
          <View className="gap-2.5">
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleVerifyAndUnlock}
              className="h-[54px] rounded-full bg-primary items-center justify-center flex-row"
              style={SHADOW.tactile}
            >
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
              <Text className="text-[15px] font-hanken-extrabold text-white ml-2">
                Retry Unlock
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              className="h-[48px] rounded-full bg-white border border-slate-200 items-center justify-center"
            >
              <Text className="text-[14px] font-geist-bold text-slate-600">
                Go Back
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="h-[54px] rounded-full bg-white border border-slate-200 items-center justify-center">
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text className="text-[13px] font-hanken-bold text-slate-600 ml-2.5">
                Verifying access permissions...
              </Text>
            </View>
          </View>
        )}

        {/* Thông tin định danh trạm tủ dưới chân trang */}
        <Text className="text-center text-[10px] font-geist text-slate-400 mt-5">
          {targetStation} · Secure smart locker connection
        </Text>
      </ScrollView>
    </View>
  );
}

// Thành phần hiển thị ô ngăn tủ trong sơ đồ trực quan của trạm tủ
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
      className={`h-[52px] rounded-xl border items-center justify-center ${
        active
          ? "bg-blue-50 border-2 border-primary"
          : "bg-slate-50 border border-slate-200/80"
      } ${className}`}
    >
      <View className="flex-row items-center">
        <View
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            active ? "bg-primary" : "bg-slate-400"
          }`}
        />

        <Text
          className={`text-[11px] font-geist-bold ${
            active ? "text-primary" : "text-slate-600"
          }`}
        >
          #{code}
        </Text>
      </View>

      {active && (
        <Text className="text-[8px] font-geist-bold text-primary mt-0.5 tracking-wider">
          YOUR PARCEL
        </Text>
      )}
    </View>
  );
}

// Dòng hiển thị một bước kiểm tra xác thực bảo mật kèm hiệu ứng xuất hiện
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
  status: AccessRowStatus;
  last?: boolean;
  animOpacity: Animated.Value;
  animTranslate: Animated.Value;
}) {
  const passed = status === "passed";
  const failed = status === "failed";
  const checking = status === "checking";
  const blocked = status === "blocked";
  const waiting = status === "waiting";

  return (
    <Animated.View
      style={{
        opacity: animOpacity,
        transform: [{ translateY: animTranslate }],
      }}
    >
      <View
        className={`flex-row items-center px-4 py-3.5 ${
          !last ? "border-b border-slate-100" : ""
        }`}
      >
        <Text
          className={`w-7 text-[10px] font-geist-bold ${
            blocked || waiting ? "text-slate-300" : "text-slate-400"
          }`}
        >
          {number}
        </Text>

        <Text
          className={`flex-1 text-[13px] font-hanken-bold ${
            blocked
              ? "text-slate-400"
              : waiting
              ? "text-slate-400"
              : "text-slate-800"
          }`}
        >
          {label}
        </Text>

        {passed ? (
          <View className="flex-row items-center bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <Text className="text-[10px] font-geist-bold text-emerald-600 mr-1.5">
              PASS
            </Text>
            <Ionicons name="checkmark-circle" size={15} color={COLORS.success} />
          </View>
        ) : failed ? (
          <View className="flex-row items-center bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
            <Text className="text-[10px] font-geist-bold text-rose-600 mr-1.5">
              FAIL
            </Text>
            <Ionicons name="close-circle" size={15} color="#EF4444" />
          </View>
        ) : checking ? (
          <View className="flex-row items-center bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
            <Text className="text-[10px] font-geist-bold text-primary mr-1.5">
              CHECK
            </Text>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : blocked ? (
          <View className="flex-row items-center bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
            <Text className="text-[9px] font-geist-bold text-slate-400 mr-1">
              BLOCKED
            </Text>
            <Ionicons name="remove-circle-outline" size={13} color="#94A3B8" />
          </View>
        ) : (
          <View className="flex-row items-center bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200/80">
            <Text className="text-[9px] font-geist-bold text-slate-400 mr-1">
              WAIT
            </Text>
            <Ionicons name="ellipsis-horizontal" size={13} color="#94A3B8" />
          </View>
        )}
      </View>
    </Animated.View>
  );
}