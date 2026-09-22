import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLockerStore, LockerSize } from "@/store/useLockerStore";
import { LockerGrid2D, ShipperAuthModal } from "@/components/organisms";
import { PackageSizePicker } from "@/components/molecules";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS, SHADOW } from "@/constants/theme";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";

const CARRIERS = [
  "Shopee Xpress",
  "GHTK",
  "GHN",
  "Viettel Post",
  "Khác",
];

const SIZE_RANK: Record<LockerSize, number> = {
  S: 1,
  M: 2,
  L: 3,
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
  } = useLockerStore();

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Khôi phục phiên làm việc của tài xế khi mở màn hình
  useEffect(() => {
    initShipperSession();
  }, [initShipperSession]);

  // Tải danh sách ngăn tủ thực tế khi vào màn hình hoặc khi đổi mã trạm tủ
  useEffect(() => {
    const targetCode = activeDraft.lockerCode || "LK-S101-01";
    fetchLockerBoxes(targetCode);
  }, [activeDraft.lockerCode, fetchLockerBoxes]);

  // Đổi kích thước bưu phẩm và kiểm tra hủy chọn ngăn cũ nếu bị quá nhỏ
  const handleSelectSize = (size: LockerSize) => {
    setPackageSize(size);
    const currentSelected = lockers.find(
      (l) => l.code === activeDraft.selectedLockerCode,
    );
    if (currentSelected && SIZE_RANK[currentSelected.size] < SIZE_RANK[size]) {
      selectLocker("");
      showErrorToast(
        "Đã hủy chọn ngăn",
        `Ngăn #${currentSelected.code} (Cỡ ${currentSelected.size}) quá nhỏ so với bưu phẩm cỡ ${size}`,
      );
    }
  };

  // Chọn ngăn tủ trên sơ đồ 2D và kiểm tra tương thích kích thước
  const handleSelectLocker = (code: string) => {
    const targetBox = lockers.find((l) => l.code === code);
    if (targetBox && targetBox.status === "EMPTY") {
      if (SIZE_RANK[targetBox.size] < SIZE_RANK[activeDraft.packageSize]) {
        showErrorToast(
          "Ngăn tủ quá nhỏ",
          `Ngăn #${targetBox.code} (Cỡ ${targetBox.size}) không đủ chứa bưu phẩm Cỡ ${activeDraft.packageSize}. Vui lòng chọn ngăn lớn hơn hoặc bằng.`,
        );
        return;
      }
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
            "Số điện thoại này chưa được duyệt làm cư dân của tòa nhà",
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

  // Xác nhận gửi hàng và mở chốt khóa ngăn tủ
  const handleConfirmDropOff = async () => {
    if (!activeDraft.selectedLockerCode) {
      showErrorToast(
        "Chưa chọn ngăn tủ",
        "Vui lòng bấm chọn một ngăn tủ còn trống trên sơ đồ 2D",
      );
      return;
    }

    const selectedBox = lockers.find(
      (l) => l.code === activeDraft.selectedLockerCode,
    );
    if (
      selectedBox &&
      SIZE_RANK[selectedBox.size] < SIZE_RANK[activeDraft.packageSize]
    ) {
      showErrorToast(
        "Kích thước không phù hợp",
        `Ngăn #${selectedBox.code} (Cỡ ${selectedBox.size}) quá nhỏ so với kiện hàng Cỡ ${activeDraft.packageSize}`,
      );
      return;
    }

    if (!isShipperVerified) {
      showErrorToast(
        "Chưa xác thực tài xế",
        "Vui lòng xác thực số điện thoại tài xế bằng mã OTP trước khi mở tủ",
      );
      setAuthModalVisible(true);
      return;
    }

    if (!activeDraft.isReceiverVerified) {
      showErrorToast(
        "Chưa xác thực cư dân",
        "Vui lòng nhập số điện thoại cư dân hợp lệ trước khi mở tủ",
      );
      return;
    }

    if (!activeDraft.trackingId.trim()) {
      showErrorToast(
        "Thiếu mã vận đơn",
        "Vui lòng nhập hoặc tạo mã vận đơn của bưu kiện",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitDropOff();
      setIsSubmitting(false);

      if (res) {
        showSuccessToast(
          "Mở ngăn tủ thành công",
          `Cửa ngăn tủ số #${activeDraft.selectedLockerCode} đã bật mở!`,
        );

        router.push("/locker/interaction");
      }
    } catch (err: any) {
      setIsSubmitting(false);
      const msg =
        err?.response?.data?.message ||
        "Gửi hàng vào tủ thất bại, vui lòng thử lại";
      showErrorToast("Lỗi gửi hàng", msg);
    }
  };

  const stationTitle = currentLocker
    ? `${currentLocker.name} (${currentLocker.code})`
    : `Trạm Tủ Thông Minh (${activeDraft.lockerCode || "LK-S101-01"})`;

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
          Gửi Hàng Vào Trạm Tủ
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Card trạng thái xác thực tài xế */}
        {isShipperVerified ? (
          <View
            className="bg-surface rounded-xl p-4 border border-outline mb-4 flex-row items-center justify-between"
            style={SHADOW.card}
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-emerald-500/15 items-center justify-center">
                <Ionicons name="shield-checkmark" size={20} color="#10B981" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-[14px] font-hanken-bold text-on-surface">
                    Tài Xế: {shipperPhone}
                  </Text>
                  <View className="bg-emerald-500/15 px-1.5 py-0.5 rounded">
                    <Text className="text-[10px] font-geist-bold text-emerald-600">
                      ĐÃ XÁC THỰC
                    </Text>
                  </View>
                </View>
                <Text className="text-[11px] font-hanken text-on-surface-variant mt-0.5">
                  Phiên tin cậy 60 ngày • Gửi hàng liên hoàn siêu tốc
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setAuthModalVisible(true)}
              className="px-2.5 py-1.5 rounded-lg bg-surface-elevated border border-outline ml-2"
            >
              <Text className="text-[11px] font-hanken-medium text-on-surface-variant">
                Đổi SĐT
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
                    Chưa Xác Thực SĐT Tài Xế
                  </Text>
                </View>
                <Text className="text-[11px] font-hanken text-on-surface-variant mt-0.5 leading-4">
                  Xác thực 1 lần duy nhất bằng mã OTP để mở quyền gửi hàng
                </Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setAuthModalVisible(true)}
              className="px-3.5 py-2 rounded-lg bg-primary items-center justify-center"
            >
              <Text className="text-[12px] font-hanken-bold text-white">
                Xác Thực
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Card thông tin người nhận và bưu kiện */}
        <View
          className="bg-surface rounded-xl p-4 border border-outline mb-5"
          style={SHADOW.card}
        >
          <Text className="text-[11px] font-geist-semibold text-on-surface-variant tracking-[0.5px] mb-3">
            1. THÔNG TIN NGƯỜI NHẬN & BƯU KIỆN
          </Text>

          {/* Ô nhập số điện thoại cư dân */}
          <Text className="text-[13px] font-hanken text-on-surface-variant mb-1.5">
            Số điện thoại Cư Dân (*)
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
              placeholder="Nhập 10 số (VD: 0912345678)..."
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
                  Căn hộ: {activeDraft.apartment}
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
            Mã Vận Đơn (*)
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
              placeholder="VD: SPX839201948..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              autoCapitalize="characters"
              className="flex-1 text-[13px] font-geist-semibold text-on-surface ml-2"
            />
            <TouchableOpacity
              onPress={() =>
                updateDraft({
                  trackingId: `SPX-${Math.floor(100000 + Math.random() * 900000)}`,
                })
              }
              className="bg-primary/20 px-2 py-1 rounded"
            >
              <Text className="text-[11px] font-geist-semibold text-primary">
                Tự tạo mã
              </Text>
            </TouchableOpacity>
          </View>

          {/* Chọn nhanh hãng vận chuyển */}
          <Text className="text-[13px] font-hanken text-on-surface-variant mb-2">
            Hãng Vận Chuyển:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {CARRIERS.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => updateDraft({ carrier: c })}
                className={`px-3 py-1.5 rounded-md border ${
                  activeDraft.carrier === c
                    ? "bg-primary border-primary"
                    : "bg-surface-elevated border-outline"
                }`}
              >
                <Text
                  className={`text-[12px] font-geist-semibold ${
                    activeDraft.carrier === c ? "text-white" : "text-on-surface-variant"
                  }`}
                >
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Bộ chọn kích thước gói hàng */}
        <Text className="text-[15px] font-hanken-bold text-on-surface mb-3">
          2. Chọn Kích Thước Bưu Phẩm
        </Text>
        <PackageSizePicker
          selectedSize={activeDraft.packageSize}
          onSelectSize={handleSelectSize}
          className="mb-5"
        />

        {/* Sơ đồ bàn cờ ngăn tủ 2D thời gian thực */}
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-[15px] font-hanken-bold text-on-surface">
            3. Chọn Ngăn Tủ Trống
          </Text>
          {isLoading && (
            <ActivityIndicator size="small" color={COLORS.primary} />
          )}
        </View>

        <LockerGrid2D
          lockers={lockers}
          selectedCode={activeDraft.selectedLockerCode}
          onSelectLocker={handleSelectLocker}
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
              ? "ĐANG MỞ KHÓA NGĂN TỦ..."
              : `GỬI HÀNG VÀO NGĂN #${activeDraft.selectedLockerCode || "--"}`
          }
          onPress={handleConfirmDropOff}
          disabled={isSubmitting}
          variant="primary"
          size="lg"
          rightIcon={
            isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="lock-open" size={20} color="#FFFFFF" />
            )
          }
        />
      </View>

      {/* Modal xác thực tài xế giao hàng */}
      <ShipperAuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />
    </View>
  );
}
