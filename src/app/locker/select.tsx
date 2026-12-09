import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore, LockerSize } from "@/store/useLockerStore";
import { useShallow } from "zustand/react/shallow";
import { LockerGrid2D, ShipperAuthModal } from "@/components/organisms";
import { TrackingScannerModal } from "@/components/organisms/TrackingScannerModal";
import {
  PackageSizePicker,
  ParcelNoteInput,
  DropOffConfirmSheet,
} from "@/components/molecules";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";
import { CARRIER_REGISTRY } from "@/constants/carriers";
import type { TrackingParseResult } from "@/utils/tracking";
import { getErrorMessage } from "@/apis/client";
import {
  SIZE_RANK,
  getPreferredBoxSize,
  isBoxSelectable,
} from "@/utils/locker-size";

// Tạo thông báo từ chối khi ngăn đã chọn không phải cỡ ưu tiên cho kiện hàng
const buildSizeRejection = (
  boxSize: LockerSize,
  parcelSize: LockerSize,
  preferredSize: LockerSize | null,
) => {
  if (SIZE_RANK[boxSize] < SIZE_RANK[parcelSize]) {
    return {
      title: "Compartment Too Small",
      message: `Size ${boxSize} box cannot fit a Size ${parcelSize} parcel.`,
    };
  }
  if (!preferredSize) {
    return {
      title: "No Compartment Available",
      message: `No empty box can fit a Size ${parcelSize} parcel right now.`,
    };
  }
  return {
    title: "Use a Better-Fit Box",
    message: `Size ${preferredSize} boxes are still available. Larger boxes are offered only when smaller ones run out.`,
  };
};

// Màn hình chọn ngăn tủ 2D, tra cứu cư dân và thực hiện gửi hàng cho Shipper
export default function SelectLockerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    lockers,
    currentLocker,
    activeDraft,
    selectLocker,
    setPackageSize,
    updateDraft,
    fetchLockerBoxes,
    lookupReceiverPhone,
    submitDropOff,
    isLoading,
    shipperPhone,
    isShipperVerified,
    initShipperSession,
  } = useLockerStore(
    useShallow((state) => ({
      lockers: state.lockers,
      currentLocker: state.currentLocker,
      activeDraft: state.activeDraft,
      selectLocker: state.selectLocker,
      setPackageSize: state.setPackageSize,
      updateDraft: state.updateDraft,
      fetchLockerBoxes: state.fetchLockerBoxes,
      lookupReceiverPhone: state.lookupReceiverPhone,
      submitDropOff: state.submitDropOff,
      isLoading: state.isLoading,
      shipperPhone: state.shipperPhone,
      isShipperVerified: state.isShipperVerified,
      initShipperSession: state.initShipperSession,
    })),
  );

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  // Khôi phục phiên làm việc của tài xế khi mở màn hình
  useEffect(() => {
    initShipperSession();
  }, [initShipperSession]);

  // Tải danh sách ngăn tủ thực tế khi vào màn hình hoặc khi đổi mã trạm tủ
  useEffect(() => {
    if (!activeDraft.lockerCode) return;
    fetchLockerBoxes(activeDraft.lockerCode);
  }, [activeDraft.lockerCode, fetchLockerBoxes]);

  // Kéo xuống để tải lại sơ đồ ngăn tủ mới nhất của trạm đang chọn
  const handleRefresh = useCallback(async () => {
    if (!activeDraft.lockerCode) return;
    setRefreshing(true);
    await fetchLockerBoxes(activeDraft.lockerCode);
    setRefreshing(false);
  }, [activeDraft.lockerCode, fetchLockerBoxes]);

  // Cỡ ngăn ưu tiên: nhỏ nhất còn trống mà vẫn chứa được kiện hàng
  const preferredSize = useMemo(
    () => getPreferredBoxSize(lockers, activeDraft.packageSize),
    [lockers, activeDraft.packageSize],
  );

  // Đổi kích thước bưu phẩm và hủy chọn ngăn cũ nếu không còn là cỡ ưu tiên
  const handleSelectSize = (size: LockerSize) => {
    setPackageSize(size);
    const currentSelected = lockers.find(
      (l) => l.code === activeDraft.selectedLockerCode,
    );
    if (
      currentSelected &&
      currentSelected.size !== getPreferredBoxSize(lockers, size)
    ) {
      selectLocker("");
      showErrorToast(
        "Locker Deselected",
        `Box #${currentSelected.code} (Size ${currentSelected.size}) is no longer the best fit for a Size ${size} parcel`,
      );
    }
  };

  // Chọn ngăn tủ trên sơ đồ 2D, chỉ nhận ngăn đúng cỡ ưu tiên
  const handleSelectLocker = (code: string) => {
    const targetBox = lockers.find((l) => l.code === code);
    if (targetBox && targetBox.status === "EMPTY" && targetBox.size !== preferredSize) {
      const { title, message } = buildSizeRejection(
        targetBox.size,
        activeDraft.packageSize,
        preferredSize,
      );
      showErrorToast(title, message);
      return;
    }
    selectLocker(code);
  };

  // Tra cứu tự động cư dân theo số điện thoại
  const handlePhoneChange = useCallback(
    async (text: string) => {
      const cleanPhone = text.replace(/\D/g, "");
      updateDraft({ receiverPhone: cleanPhone });
      setLookupError("");

      if (cleanPhone.length >= 10) {
        setIsLookingUp(true);
        const result = await lookupReceiverPhone(cleanPhone, activeDraft.lockerCode);
        setIsLookingUp(false);

        if (!result) {
          setLookupError(
            "This phone number is not registered as a building resident",
          );
        }
      } else {
        updateDraft({
          receiverName: "",
          apartment: "",
          isReceiverVerified: false,
        });
      }
    },
    [activeDraft.lockerCode, lookupReceiverPhone, updateDraft],
  );

  // Nhận mã vận đơn vừa quét: điền vào bản nháp, tự chọn hãng nếu nhận ra và đóng màn quét
  const handleTrackingScanned = useCallback(
    (result: TrackingParseResult) => {
      updateDraft({
        trackingId: result.trackingId,
        ...(result.carrierName ? { carrier: result.carrierName } : {}),
      });
      setScannerVisible(false);
      showSuccessToast(
        "Tracking Code Scanned",
        result.carrierName
          ? `${result.carrierName} · ${result.trackingId}`
          : result.trackingId,
      );
    },
    [updateDraft],
  );

  // Kiểm tra đủ thông tin gửi hàng rồi mở hộp thoại để tài xế xác nhận lần cuối trước khi mở ngăn
  const handleConfirmDropOff = () => {
    if (!activeDraft.selectedLockerCode) {
      showErrorToast(
        "No Locker Selected",
        "Please select an available locker box from the layout",
      );
      return;
    }

    const selectedBox = lockers.find(
      (l) => l.code === activeDraft.selectedLockerCode,
    );
    if (selectedBox && selectedBox.size !== preferredSize) {
      const { title, message } = buildSizeRejection(
        selectedBox.size,
        activeDraft.packageSize,
        preferredSize,
      );
      showErrorToast(title, message);
      return;
    }

    if (!isShipperVerified) {
      showErrorToast(
        "Courier Not Verified",
        "Please verify your courier phone number via OTP before opening locker",
      );
      setAuthModalVisible(true);
      return;
    }

    if (!activeDraft.isReceiverVerified) {
      showErrorToast(
        "Resident Not Verified",
        "Please enter a valid resident phone number before opening locker",
      );
      return;
    }

    if (!activeDraft.trackingId.trim()) {
      showErrorToast(
        "Missing Tracking ID",
        "Please scan or enter a tracking ID for this parcel",
      );
      return;
    }

    if (!activeDraft.carrier) {
      showErrorToast(
        "Missing Carrier",
        "Please choose the carrier of this parcel",
      );
      return;
    }

    setConfirmVisible(true);
  };

  // Tài xế đã đối chiếu thông tin trong hộp thoại xác nhận: gọi API gửi hàng và mở chốt khóa ngăn tủ
  const handleSubmitDropOff = async () => {
    setConfirmVisible(false);
    setIsSubmitting(true);
    try {
      const res = await submitDropOff();
      setIsSubmitting(false);

      if (res) {
        showSuccessToast(
          "Locker Door Unlocked",
          `Open compartment #${activeDraft.selectedLockerCode} and place the parcel inside.`,
        );

        router.push("/locker/interaction");
      }
    } catch (err) {
      setIsSubmitting(false);
      const msg =
        getErrorMessage(err, "Failed to drop off parcel. Please try again.");
      showErrorToast("Drop-off Failed", msg);
    }
  };

  const stationTitle = currentLocker
    ? `${currentLocker.name} (${currentLocker.code})`
    : `Smart Locker Station${activeDraft.lockerCode ? ` (${activeDraft.lockerCode})` : ""}`;

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Thanh tiêu đề đỉnh */}
      <View className="flex-row items-center justify-between px-4 pb-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-elevated justify-center items-center border border-outline"
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.onSurface} />
        </TouchableOpacity>
        <Text className="text-[17px] font-hanken-bold text-on-surface">
          Drop Off Parcel
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Card trạng thái xác thực tài xế */}
        {isShipperVerified ? (
          <View
            className="bg-surface rounded-xl p-4 border border-outline mb-4 flex-row items-center justify-between"
            style={SHADOW.card}
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-emerald-500/15 items-center justify-center">
                <Ionicons name="shield-checkmark" size={20} color={COLORS.success} />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-[14px] font-hanken-bold text-on-surface">
                    Courier: {shipperPhone}
                  </Text>
                  <View className="bg-emerald-500/15 px-1.5 py-0.5 rounded">
                    <Text className="text-[10px] font-geist-bold text-emerald-600">
                      VERIFIED
                    </Text>
                  </View>
                </View>
                <Text className="text-[11px] font-hanken text-on-surface-variant mt-0.5">
                  60-day active session • Multi-drop ready
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setAuthModalVisible(true)}
              className="px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-outline ml-2"
            >
              <Text className="text-[11px] font-hanken-medium text-on-surface-variant">
                Change
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View
            className="bg-surface rounded-xl p-4 border border-outline mb-4 flex-row items-center justify-between"
            style={SHADOW.card}
          >
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <View className="w-9 h-9 rounded-full bg-amber-500/10 items-center justify-center">
                <Ionicons name="shield-outline" size={20} color="#D97706" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-[13px] font-hanken-bold text-on-surface">
                    Courier Phone Not Verified
                  </Text>
                </View>
                <Text className="text-[11px] font-hanken text-on-surface-variant mt-0.5 leading-4">
                  One-time OTP verification to enable parcel drop-off access
                </Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setAuthModalVisible(true)}
              className="px-3.5 py-2 rounded-lg bg-primary items-center justify-center"
            >
              <Text className="text-[12px] font-hanken-bold text-white">
                Verify
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tiêu đề Bước 1: Thông tin người nhận và bưu kiện */}
        <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
          1. Recipient & Parcel Details
        </Text>

        {/* Card thông tin người nhận và bưu kiện */}
        <View
          className="bg-surface rounded-xl p-4 border border-outline mb-5"
          style={SHADOW.card}
        >
          {/* Ô nhập số điện thoại cư dân */}
          <Text className="text-[13px] font-hanken text-on-surface-variant mb-1.5">
            Resident Phone Number (*)
          </Text>
          <View className="flex-row items-center bg-surface-elevated rounded-md px-3 py-2.5 border border-outline mb-2">
            <Ionicons
              name="call-outline"
              size={18}
              color={COLORS.primary}
              className="mr-2"
            />
            <TextInput
              value={activeDraft.receiverPhone}
              onChangeText={handlePhoneChange}
              placeholder="Enter 10 digits (e.g. 0912345678)..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              keyboardType="phone-pad"
              className="flex-1 text-[13px] font-geist-semibold text-on-surface ml-2"
              maxLength={11}
            />
            {isLookingUp && (
              <ActivityIndicator size="small" color={COLORS.primary} />
            )}
          </View>

          {/* Hiển thị kết quả tra cứu cư dân hợp lệ */}
          {activeDraft.isReceiverVerified ? (
            <View className="bg-success/15 border border-success/30 rounded-md p-3 mb-3 flex-row items-center">
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={COLORS.success}
                className="mr-2"
              />
              <View className="ml-2 flex-1">
                <Text className="text-[14px] font-hanken-bold text-success">
                  {activeDraft.receiverName}
                </Text>
                <Text className="text-[12px] font-hanken text-on-surface-variant">
                  Unit: {activeDraft.apartment}
                </Text>
              </View>
            </View>
          ) : lookupError ? (
            <View className="bg-error/15 border border-error/30 rounded-md p-2.5 mb-3 flex-row items-center">
              <Ionicons
                name="alert-circle"
                size={18}
                color={COLORS.error}
                className="mr-1.5"
              />
              <Text className="text-[12px] font-hanken text-error flex-1 ml-1.5">
                {lookupError}
              </Text>
            </View>
          ) : null}

          {/* Ô nhập mã vận đơn */}
          <Text className="text-[13px] font-hanken text-on-surface-variant mb-1.5">
            Tracking Number (*)
          </Text>
          <View className="flex-row items-center bg-surface-elevated rounded-md px-3 py-2.5 border border-outline mb-3">
            <Ionicons
              name="barcode-outline"
              size={18}
              color={COLORS.primary}
              className="mr-2"
            />
            <TextInput
              value={activeDraft.trackingId}
              onChangeText={(text) => updateDraft({ trackingId: text })}
              placeholder="e.g. SPX839201948..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              autoCapitalize="characters"
              className="flex-1 text-[13px] font-geist-semibold text-on-surface ml-2"
            />
            <TouchableOpacity
              onPress={() => setScannerVisible(true)}
              className="flex-row items-center bg-primary px-2.5 py-1.5 rounded ml-1"
            >
              <Ionicons name="scan-outline" size={14} color={COLORS.onPrimary} />
              <Text className="text-[11px] font-geist-semibold text-white ml-1">
                Scan
              </Text>
            </TouchableOpacity>
          </View>

          {/* Chọn nhanh hãng vận chuyển */}
          <Text className="text-[13px] font-hanken text-on-surface-variant mb-2">
            Carrier:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {CARRIER_REGISTRY.map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => updateDraft({ carrier: c.name })}
                className={`px-3 py-1.5 rounded-md border ${
                  activeDraft.carrier === c.name
                    ? "bg-primary border-primary"
                    : "bg-surface-elevated border-outline"
                }`}
              >
                <Text
                  className={`text-[12px] font-geist-semibold ${
                    activeDraft.carrier === c.name ? "text-white" : "text-on-surface-variant"
                  }`}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Ghi chú tùy chọn gửi kèm kiện hàng cho cư dân */}
          <ParcelNoteInput
            value={activeDraft.note ?? ""}
            onChangeText={(text) => updateDraft({ note: text })}
            className="mt-3"
          />
        </View>

        {/* Bộ chọn kích thước gói hàng */}
        <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
          2. Select Parcel Size
        </Text>
        <PackageSizePicker
          selectedSize={activeDraft.packageSize}
          onSelectSize={handleSelectSize}
          className="mb-5"
        />

        {/* Sơ đồ bàn cờ ngăn tủ 2D thời gian thực */}
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-[15px] font-hanken-bold text-on-surface">
            3. Select Available Locker
          </Text>
          {isLoading && (
            <ActivityIndicator size="small" color={COLORS.primary} />
          )}
        </View>

        {/* Gợi ý cỡ ngăn đang được phép chọn theo kích thước kiện hàng */}
        <Text className="text-[12px] font-hanken text-on-surface-variant mb-3">
          {!preferredSize
            ? `No empty box can fit a Size ${activeDraft.packageSize} parcel right now`
            : preferredSize === activeDraft.packageSize
              ? `Showing Size ${preferredSize} boxes for this parcel`
              : `No Size ${activeDraft.packageSize} box left, Size ${preferredSize} is available`}
        </Text>

        <LockerGrid2D
          lockers={lockers}
          selectedCode={activeDraft.selectedLockerCode}
          onSelectLocker={handleSelectLocker}
          isSelectable={(box) => isBoxSelectable(box, preferredSize)}
          locationName={stationTitle}
        />
      </ScrollView>

      {/* Thanh nút cố định dưới đáy */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-surface px-5 pt-3 border-t border-outline"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <GlowButton
          title={
            isSubmitting
              ? "UNLOCKING COMPARTMENT..."
              : `DEPOSIT TO BOX #${activeDraft.selectedLockerCode || "--"}`
          }
          onPress={handleConfirmDropOff}
          disabled={isSubmitting}
          variant="primary"
          size="lg"
          rightIcon={
            isSubmitting ? (
              <ActivityIndicator size="small" color={COLORS.onPrimary} />
            ) : (
              <Ionicons name="lock-open" size={20} color={COLORS.onPrimary} />
            )
          }
        />
      </View>

      {/* Modal quét mã vạch mã vận đơn */}
      <TrackingScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onResult={handleTrackingScanned}
      />

      {/* Hộp thoại đối chiếu thông tin trước khi mở ngăn đặt hàng */}
      <DropOffConfirmSheet
        visible={confirmVisible}
        draft={activeDraft}
        onClose={() => setConfirmVisible(false)}
        onConfirm={handleSubmitDropOff}
      />

      {/* Modal xác thực tài xế giao hàng */}
      <ShipperAuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />
    </View>
  );
}
