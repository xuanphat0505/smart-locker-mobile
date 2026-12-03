import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";

import { COLORS, SHADOW } from "@/constants/theme";
import { useAuthStore } from "@/store/useAuthStore";
import { useShallow } from "zustand/react/shallow";
import { useLockerStore } from "@/store/useLockerStore";
import { useStationHealth } from "@/hooks/locker/useStationHealth";
import {
  PinCodeDisplay,
  StationDetectorBadge,
} from "@/components/molecules/locker";

// Màn hình nhập mã PIN 6 số nhận hàng phong cách Citibox tích hợp bàn phím hệ điều hành và dán clipboard
export default function EnterPinScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const {
    shipments,
    currentLocker,
    fetchLockerByCode,
    fetchMyPackages,
  } = useLockerStore(
    useShallow((state) => ({
      shipments: state.shipments,
      currentLocker: state.currentLocker,
      fetchLockerByCode: state.fetchLockerByCode,
      fetchMyPackages: state.fetchMyPackages,
    })),
  );

  const [pinCode, setPinCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Tìm các đơn hàng đang chờ nhận của người dùng để làm gợi ý thao tác nhanh
  const pendingShipments = useMemo(() => {
    return shipments.filter(
      (s) => s.status === "WAITING_FOR_PICKUP" && s.otpCode,
    );
  }, [shipments]);

  // Phân giải mã trạm tủ ưu tiên theo thứ tự: URL params -> Trạm chỉ định của cư dân -> Store -> Bưu kiện -> Mặc định
  const targetStation = useMemo(() => {
    return user?.assignedLocker?.code || currentLocker?.code || "";
  }, [user?.assignedLocker?.code, currentLocker?.code]);

  // Trạng thái trực tuyến thật của trạm tủ do máy chủ báo về
  const stationStatus = useStationHealth(targetStation);

  // Tải thông tin trạm tủ từ API nếu chưa có trong bộ nhớ
  useEffect(() => {
    const isLockerAvailable =
      (currentLocker && currentLocker.code === targetStation) ||
      (user?.assignedLocker && user.assignedLocker.code === targetStation);

    if (targetStation && !isLockerAvailable) {
      fetchLockerByCode(targetStation);
    }
  }, [targetStation, currentLocker, user?.assignedLocker, fetchLockerByCode]);

  // Phân giải tên trạm tủ theo tên cấu hình locker.name
  const stationName = useMemo(() => {
    if (
      currentLocker &&
      currentLocker.code === targetStation &&
      currentLocker.name
    ) {
      return currentLocker.name;
    }
    if (
      user?.assignedLocker &&
      user.assignedLocker.code === targetStation &&
      user.assignedLocker.name
    ) {
      return user.assignedLocker.name;
    }
    const matchingShipment = pendingShipments.find(
      (s) => s.stationCode === targetStation,
    );
    if (matchingShipment?.buildingName) {
      return matchingShipment.buildingName;
    }
    return (
      currentLocker?.name ||
      user?.assignedLocker?.name ||
      "Smart Locker Station"
    );
  }, [currentLocker, user?.assignedLocker, pendingShipments, targetStation]);

  // Cập nhật mã PIN và xóa thông báo lỗi khi người dùng gõ phím
  const handlePinChange = useCallback((newPin: string) => {
    setErrorMessage("");
    setPinCode(newPin);
  }, []);

  // Chọn nhanh bưu kiện có sẵn từ danh sách gợi ý và chuyển tiếp sang màn hình mở tủ, nơi kiểm tra cự ly BLE
  const handleSelectSuggestion = useCallback(
    (item: (typeof pendingShipments)[0]) => {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      setPinCode(item.otpCode);
      router.replace({
        pathname: "/locker/pickup",
        params: {
          id: item.id,
          locker: item.lockerCode || String(item.boxNumber || "04"),
          stationCode: item.stationCode || targetStation,
          otp: item.otpCode,
          hasQrProof: "false",
        },
      });
    },
    [router, targetStation],
  );

  // Xác thực mã PIN và chuyển tiếp sang màn hình mở tủ, nơi kiểm tra cự ly BLE
  const handleConfirmPin = useCallback(async () => {
    if (pinCode.length !== 6 || isVerifying) return;

    Keyboard.dismiss();
    setIsVerifying(true);
    setErrorMessage("");

    try {
      // Đối soát mã PIN trong kho dữ liệu cục bộ trước
      let matched = shipments.find(
        (s) =>
          s.otpCode === pinCode &&
          s.status !== "PICKED_UP" &&
          s.status !== "delivered",
      );

      // Nếu chưa có trong local store thì cập nhật lại danh sách bưu kiện mới nhất
      if (!matched) {
        const refreshed = await fetchMyPackages();
        matched = refreshed.find(
          (s) =>
            s.otpCode === pinCode &&
            s.status !== "PICKED_UP" &&
            s.status !== "delivered",
        );
      }

      if (matched) {
        safeNotification(Haptics.NotificationFeedbackType.Success);

        router.replace({
          pathname: "/locker/pickup",
          params: {
            id: matched.id,
            locker: matched.lockerCode || String(matched.boxNumber || "04"),
            stationCode: matched.stationCode || targetStation,
            otp: matched.otpCode,
            hasQrProof: "false",
          },
        });
        return;
      }

      // Trường hợp nhận hộ chuyển tiếp sang màn hình mở tủ, nơi kiểm tra cự ly BLE
      safeNotification(Haptics.NotificationFeedbackType.Success);

      router.replace({
        pathname: "/locker/pickup",
        params: {
          stationCode: targetStation,
          otp: pinCode,
          hasQrProof: "false",
        },
      });
    } catch {
      safeNotification(Haptics.NotificationFeedbackType.Error);

      setErrorMessage("Invalid or expired pickup code");
    } finally {
      setIsVerifying(false);
    }
  }, [pinCode, isVerifying, shipments, fetchMyPackages, router, targetStation]);

  // Mở biểu mẫu báo lỗi với nhóm OTP và mã trạm tủ hiện tại
  const handleReportOtpIssue = useCallback(() => {
    router.push({
      pathname: "/issues/new",
      params: { category: "OTP", lockerCode: targetStation },
    });
  }, [router, targetStation]);


  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View className="flex-1">
          {/* Thanh điều hướng đỉnh trang */}
          <View className="flex-row items-center justify-between px-5 py-2 mb-1">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.back()}
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 items-center justify-center"
              style={SHADOW.card}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.secondary} />
            </TouchableOpacity>

            <Text className="text-[16px] font-hanken-extrabold text-slate-800">
              Enter Pickup Code
            </Text>

            <View className="w-10" />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20 }}
          >
            {/* Huy hiệu thông tin trạm tủ */}
            <StationDetectorBadge
              stationCode={targetStation}
              stationName={stationName}
              status={stationStatus}
            />

            {/* Tiêu đề và lời nhắc thao tác */}
            <View className="items-center my-2">
              <Text className="text-[20px] font-hanken-extrabold text-slate-900 tracking-tight mb-1 text-center">
                Enter 6-Digit PIN
              </Text>
              <Text className="text-[13px] font-hanken text-slate-500 text-center max-w-[280px]">
                Enter the 6-digit code from your notification or shared by
                sender.
              </Text>
            </View>

            {/* Ô nhập mã 6 ký tự tích hợp bàn phím hệ thống và nút dán clipboard */}
            <PinCodeDisplay
              code={pinCode}
              onChangeCode={handlePinChange}
              maxLength={6}
              isError={Boolean(errorMessage)}
              errorMessage={errorMessage}
              disabled={isVerifying}
              autoFocus
            />

            {/* Liên kết báo lỗi OTP khi nhập mã không thành công */}
            {errorMessage ? (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleReportOtpIssue}
                className="self-center py-2"
              >
                <Text className="text-[12px] font-hanken-bold text-primary">
                  Report an OTP issue
                </Text>
              </TouchableOpacity>
            ) : null}

            {/* Thẻ gợi ý mã bưu phẩm chờ nhận */}
            {pendingShipments.length > 0 && pinCode.length === 0 ? (
              <View className="bg-white p-3 rounded-2xl border border-slate-100 my-2">
                <Text className="text-[11px] font-hanken-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                  Ready for Pickup
                </Text>
                {pendingShipments.slice(0, 2).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.7}
                    onPress={() => handleSelectSuggestion(item)}
                    className="flex-row items-center justify-between py-2 border-b border-slate-100 last:border-b-0"
                  >
                    <View className="flex-1 mr-2">
                      <Text
                        className="text-[12px] font-hanken-bold text-slate-800"
                        numberOfLines={1}
                      >
                        {item.trackingCode} • Locker #{item.lockerCode}
                      </Text>
                      <Text className="text-[11px] font-hanken text-slate-400">
                        PIN: {item.otpCode}
                      </Text>
                    </View>
                    <View className="bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                      <Text className="text-[10px] font-geist-bold text-primary">
                        Use this PIN
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <View className="flex-1 min-h-[16px]" />

            {/* Nút bấm xác nhận mở tủ */}
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={pinCode.length < 6 || isVerifying}
              onPress={handleConfirmPin}
              className={`w-full py-4 rounded-2xl items-center justify-center my-3 ${
                pinCode.length === 6 && !isVerifying
                  ? "bg-[#111315] border border-[#272A30]"
                  : "bg-slate-200 border border-transparent"
              }`}
              style={pinCode.length === 6 ? SHADOW.darkCard : undefined}
            >
              {isVerifying ? (
                <ActivityIndicator size="small" color={COLORS.onPrimary} />
              ) : (
                <View className="flex-row items-center">
                  <Text
                    className={`text-[15px] font-hanken-extrabold mr-2 ${
                      pinCode.length === 6 ? "text-white" : "text-slate-400"
                    }`}
                  >
                    Confirm & Unlock
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={pinCode.length === 6 ? "#FFFFFF" : "#94A3B8"}
                  />
                </View>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}
