import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { AppText } from "@/components/atoms/AppText";
import { AppInput } from "@/components/atoms/AppInput";
import { AppButton } from "@/components/atoms/AppButton";
import { SlotSizeSelector, SlotSize, PageHeader } from "@/components/molecules";
import { COLORS, SHADOW } from "@/constants/theme";

type DepositStep =
  | "step-barcode"
  | "step-station"
  | "step-size"
  | "step-unlock"
  | "step-success";

// Màn hình quy trình gửi hàng từng bước (Deposit Wizard) dành cho Shipper
export default function DepositWizardScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<DepositStep>("step-barcode");

  // Dữ liệu đơn gửi hàng
  const [trackingNumber, setTrackingNumber] = useState("#VN-99823");
  const [receiverPhone, setReceiverPhone] = useState("0987 654 321");
  const [selectedStation, setSelectedStation] = useState(
    "Trạm Sảnh A (Green Park)",
  );
  const [selectedSize, setSelectedSize] = useState<SlotSize>("M");
  const [assignedSlot, setAssignedSlot] = useState("04");

  // Xử lý chuyển sang bước cấp ngăn và mở khóa
  const handleAssignSlot = () => {
    setAssignedSlot(
      selectedSize === "S" ? "02" : selectedSize === "M" ? "04" : "06",
    );
    setCurrentStep("step-unlock");
  };

  // Xử lý hoàn tất quy trình gửi sau khi cảm biến xác nhận
  const handleCompleteDeposit = () => {
    setCurrentStep("step-success");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header điều hướng dùng chung */}
      <PageHeader
        title={
          currentStep === "step-success"
            ? "Gửi Thành Công"
            : "Quy Trình Gửi Hàng"
        }
        subtitle={
          currentStep === "step-barcode"
            ? "Bước 1 / 3"
            : currentStep === "step-station"
              ? "Bước 2 / 3"
              : currentStep === "step-size"
                ? "Bước 3 / 3"
                : undefined
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 40,
        }}
      >
        {/* BƯỚC 1: Quét hoặc nhập mã vận đơn & SĐT cư dân */}
        {currentStep === "step-barcode" && (
          <View>
            <View className="mb-3.5">
              <View className="self-start bg-primary px-2 py-0.5 rounded-full mb-1.5">
                <AppText
                  variant="label-sm"
                  color={COLORS.onPrimary}
                  className="text-[10px] font-bold"
                >
                  BƯỚC 1 / 3
                </AppText>
              </View>
              <AppText
                variant="headline-md"
                color={COLORS.onSurface}
                className="text-[19px] font-bold mb-1"
              >
                Thông Tin Bưu Phẩm
              </AppText>
              <AppText
                variant="body-md"
                color={COLORS.onSurfaceVariant}
                className="text-[13px] leading-5"
              >
                Quét mã vạch trên bưu phẩm để tự động trích xuất thông tin người
                nhận
              </AppText>
            </View>

            <View
              className="bg-white rounded-xl p-4 border border-surface-container"
              style={SHADOW.level1}
            >
              <AppInput
                label="MÃ VẬN ĐƠN (BARCODE)"
                placeholder="VD: #VN-99823"
                value={trackingNumber}
                onChangeText={setTrackingNumber}
                prefixIcon={
                  <MaterialCommunityIcons
                    name="barcode-scan"
                    size={20}
                    color={COLORS.primary}
                  />
                }
              />

              <AppInput
                label="SỐ ĐIỆN THOẠI CƯ DÂN (NGƯỜI NHẬN)"
                placeholder="VD: 0987 654 321"
                value={receiverPhone}
                onChangeText={setReceiverPhone}
                keyboardType="phone-pad"
                prefixIcon={
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={COLORS.primary}
                  />
                }
              />
            </View>

            <View className="mt-4.5">
              <AppButton
                variant="primary"
                label="Tiếp Tục: Chọn Trạm Tủ →"
                onPress={() => setCurrentStep("step-station")}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 2: Quét mã QR hoặc chọn trạm tủ */}
        {currentStep === "step-station" && (
          <View>
            <View className="mb-3.5">
              <View className="self-start bg-primary px-2 py-0.5 rounded-full mb-1.5">
                <AppText
                  variant="label-sm"
                  color={COLORS.onPrimary}
                  className="text-[10px] font-bold"
                >
                  BƯỚC 2 / 3
                </AppText>
              </View>
              <AppText
                variant="headline-md"
                color={COLORS.onSurface}
                className="text-[19px] font-bold mb-1"
              >
                Xác Nhận Trạm Tủ
              </AppText>
              <AppText
                variant="body-md"
                color={COLORS.onSurfaceVariant}
                className="text-[13px] leading-5"
              >
                Quét mã QR dán trên mặt tủ để hệ thống xác định trạm gửi
              </AppText>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedStation("Trạm Sảnh A (Green Park)")}
              className={`flex-row items-center bg-white rounded-lg p-3.5 my-1.5 border-[1.5px] ${
                selectedStation.includes("Sảnh A")
                  ? "border-primary bg-primary-fixed"
                  : "border-surface-container"
              }`}
            >
              <View className="w-11 h-11 rounded-xl bg-surface-container-low items-center justify-center mr-3">
                <MaterialCommunityIcons
                  name="locker"
                  size={26}
                  color={COLORS.primary}
                />
              </View>
              <View className="flex-1">
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[14px] font-bold"
                >
                  Trạm Sảnh A (Chung Cư Green Park)
                </AppText>
                <AppText
                  variant="label-sm"
                  color={COLORS.success}
                  className="text-[12px] mt-0.5"
                >
                  🟢 Đang kết nối IoT MQTT • 4 ngăn trống
                </AppText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedStation("Trạm Sảnh B (Green Park)")}
              className={`flex-row items-center bg-white rounded-lg p-3.5 my-1.5 border-[1.5px] ${
                selectedStation.includes("Sảnh B")
                  ? "border-primary bg-primary-fixed"
                  : "border-surface-container"
              }`}
            >
              <View className="w-11 h-11 rounded-xl bg-surface-container-low items-center justify-center mr-3">
                <MaterialCommunityIcons
                  name="locker"
                  size={26}
                  color={COLORS.primary}
                />
              </View>
              <View className="flex-1">
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[14px] font-bold"
                >
                  Trạm Sảnh B (Chung Cư Green Park)
                </AppText>
                <AppText
                  variant="label-sm"
                  color={COLORS.success}
                  className="text-[12px] mt-0.5"
                >
                  🟢 Đang kết nối IoT MQTT • 2 ngăn trống
                </AppText>
              </View>
            </TouchableOpacity>

            <View className="mt-4.5">
              <AppButton
                variant="primary"
                label="Tiếp Tục: Chọn Kích Thước Ngăn →"
                onPress={() => setCurrentStep("step-size")}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 3: Chọn kích thước ngăn tủ */}
        {currentStep === "step-size" && (
          <View>
            <View className="mb-3.5">
              <View className="self-start bg-primary px-2 py-0.5 rounded-full mb-1.5">
                <AppText
                  variant="label-sm"
                  color={COLORS.onPrimary}
                  className="text-[10px] font-bold"
                >
                  BƯỚC 3 / 3
                </AppText>
              </View>
              <AppText
                variant="headline-md"
                color={COLORS.onSurface}
                className="text-[19px] font-bold mb-1"
              >
                Chọn Cỡ Ngăn Tủ Phù Hợp
              </AppText>
              <AppText
                variant="body-md"
                color={COLORS.onSurfaceVariant}
                className="text-[13px] leading-5"
              >
                Chọn ngăn phù hợp với thể tích bưu phẩm cần gửi
              </AppText>
            </View>

            <SlotSizeSelector
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
            />

            <View className="mt-4.5">
              <AppButton
                variant="primary"
                label={`🔓 Mở Ngăn Tủ (Size ${selectedSize}) Ngay`}
                onPress={handleAssignSlot}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 4: Hướng dẫn sau khi chốt Solenoid đã mở */}
        {currentStep === "step-unlock" && (
          <View className="items-center">
            <View className="items-center py-3">
              <View className="w-20 h-20 rounded-full bg-primary items-center justify-center mb-3">
                <MaterialCommunityIcons
                  name="lock-open-variant"
                  size={42}
                  color={COLORS.onPrimary}
                />
              </View>
              <AppText
                variant="display-lg"
                color={COLORS.primary}
                className="text-[36px] font-black mb-1"
              >
                NGĂN SỐ {assignedSlot}
              </AppText>
              <AppText
                variant="headline-md"
                color={COLORS.onSurface}
                className="text-[18px] font-bold text-center mb-2"
              >
                Chốt Khóa Đã Tự Động Bật Mở!
              </AppText>
              <AppText
                variant="body-md"
                color={COLORS.onSurfaceVariant}
                className="text-[13px] text-center leading-5 max-w-[300px]"
              >
                Đèn LED chỉ dẫn tại ngăn số {assignedSlot} đang sáng. Vui lòng
                đặt kiện hàng vào và đóng chặt cửa tủ lại.
              </AppText>
            </View>

            <View
              className="w-full bg-white rounded-lg p-3.5 my-3.5 gap-2 border border-surface-container"
              style={SHADOW.level1}
            >
              <View className="flex-row items-center">
                <View className="w-2 h-2 rounded-full bg-success mr-2" />
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[13px]"
                >
                  Cảm biến IR hồng ngoại: Đang chờ nhận hàng
                </AppText>
              </View>
              <View className="flex-row items-center">
                <View className="w-2 h-2 rounded-full bg-success mr-2" />
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[13px]"
                >
                  Cảm biến Reed cửa: Đang mở
                </AppText>
              </View>
            </View>

            <View className="w-full mt-4.5">
              <AppButton
                variant="primary"
                label="✓ Tôi Đã Bỏ Hàng & Đóng Cửa Tủ"
                onPress={handleCompleteDeposit}
              />
            </View>
          </View>
        )}

        {/* BƯỚC 5: Xác nhận gửi hàng thành công & tự sinh mã OTP */}
        {currentStep === "step-success" && (
          <View className="items-center pt-3">
            <View className="mb-2">
              <Ionicons
                name="checkmark-circle"
                size={72}
                color={COLORS.success}
              />
            </View>

            <AppText
              variant="headline-lg"
              color={COLORS.onSurface}
              className="text-[22px] font-bold text-center mb-1"
            >
              Gửi Hàng Hoàn Tất! 🎉
            </AppText>

            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[13px] text-center leading-5 mb-4 max-w-[320px]"
            >
              Cảm biến kép đã xác nhận bưu phẩm nằm an toàn trong ngăn số{" "}
              {assignedSlot}. Mã OTP 6 số đã được tự động phát đến số điện thoại{" "}
              {receiverPhone}.
            </AppText>

            <View
              className="w-full bg-white rounded-lg p-3.5 border border-surface-container"
              style={SHADOW.level1}
            >
              <View className="flex-row justify-between items-center">
                <AppText
                  variant="label-sm"
                  color={COLORS.outline}
                  className="text-[11px]"
                >
                  MÃ VẬN ĐƠN:
                </AppText>
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[13px] font-bold"
                >
                  {trackingNumber}
                </AppText>
              </View>
              <View className="h-[1px] bg-surface-container my-2.5" />
              <View className="flex-row justify-between items-center">
                <AppText
                  variant="label-sm"
                  color={COLORS.outline}
                  className="text-[11px]"
                >
                  NGĂN TỦ:
                </AppText>
                <AppText
                  variant="label-md"
                  color={COLORS.primary}
                  className="text-[13px] font-bold"
                >
                  Ngăn {assignedSlot} ({selectedStation})
                </AppText>
              </View>
              <View className="h-[1px] bg-surface-container my-2.5" />
              <View className="flex-row justify-between items-center">
                <AppText
                  variant="label-sm"
                  color={COLORS.outline}
                  className="text-[11px]"
                >
                  THỜI GIAN GỬI:
                </AppText>
                <AppText
                  variant="label-md"
                  color={COLORS.onSurface}
                  className="text-[13px]"
                >
                  Vừa xong
                </AppText>
              </View>
            </View>

            <View className="w-full mt-4.5">
              <AppButton
                variant="primary"
                label="Tiếp Tục Giao Đơn Tiếp Theo"
                onPress={() => {
                  setTrackingNumber("#VN-99824");
                  setCurrentStep("step-barcode");
                }}
              />
              <View style={{ height: 10 }} />
              <AppButton
                variant="tertiary"
                label="Quay Về Trang Chủ Shipper"
                onPress={() => router.replace("/(shipper)" as any)}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
