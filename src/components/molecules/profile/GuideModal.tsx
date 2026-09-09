import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/theme";

interface GuideModalProps {
  visible: boolean;
  onClose: () => void;
}

type GuideTabType = "otp" | "qr" | "remote" | "share";

interface StepItem {
  num: string;
  action: string;
  detail: string;
}

const GUIDE_TABS: { id: GuideTabType; label: string }[] = [
  { id: "otp", label: "Mã OTP" },
  { id: "qr", label: "Quét QR" },
  { id: "remote", label: "Mở từ xa" },
  { id: "share", label: "Ủy quyền" },
];

const GUIDE_STEPS: Record<GuideTabType, StepItem[]> = {
  otp: [
    {
      num: "01",
      action: "Lấy mã nhận hàng 6 số",
      detail:
        "Xem mã OTP trong chi tiết đơn hàng hoặc thông báo gửi tới điện thoại.",
    },
    {
      num: "02",
      action: "Nhập mã tại màn hình Kiosk",
      detail: "Chạm màn hình trạm tủ, chọn Nhận Hàng và nhập chính xác mã OTP.",
    },
    {
      num: "03",
      action: "Nhận kiện hàng và đóng cửa tủ",
      detail:
        "Ô tủ tự bung chốt khóa. Lấy đồ và dùng tay đẩy chặt cửa ngăn tủ để hoàn tất.",
    },
  ],
  qr: [
    {
      num: "01",
      action: "Mở tính năng Quét QR trên ứng dụng",
      detail:
        "Nhấn vào biểu tượng camera quét mã QR tại thanh công cụ nhanh màn hình chính.",
    },
    {
      num: "02",
      action: "Hướng ống kính về mã QR tại Kiosk",
      detail:
        "Quét mã hiển thị trên màn hình trạm tủ để hệ thống tự động mở đúng ô chứa hàng.",
    },
  ],
  remote: [
    {
      num: "01",
      action: "Đứng gần trạm tủ",
      detail: "Bật Bluetooth và đứng trong phạm vi kết nối của trạm.",
    },
    {
      num: "02",
      action: "Nhấn nút Mở Tủ trong chi tiết đơn",
      detail:
        "Hệ thống truyền lệnh mở khóa trực tiếp tới ô tủ mà không cần chạm vào Kiosk.",
    },
  ],
  share: [
    {
      num: "01",
      action: "Chọn tính năng Chia sẻ mã nhận hàng",
      detail: "Mở đơn hàng cần lấy hộ và tạo mã nhận hàng dùng một lần.",
    },
    {
      num: "02",
      action: "Gửi mã an toàn cho người nhận hộ",
      detail:
        "Người thân sử dụng mã được chia sẻ để nhập tại trạm tủ và lấy đồ thay bạn.",
    },
  ],
};

// Hộp thoại hướng dẫn quy trình nhận kiện hàng với bố cục tối giản chuẩn typography
export function GuideModal({ visible, onClose }: GuideModalProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<GuideTabType>("otp");

  // Chuyển đổi tab hướng dẫn thao tác kèm phản hồi xúc giác nhẹ
  const handleSelectTab = (tabId: GuideTabType) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setActiveTab(tabId);
  };

  const steps = GUIDE_STEPS[activeTab];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/60 justify-end" onPress={onClose}>
        <Pressable
          className="bg-surface-elevated rounded-t-3xl border-t border-outline px-5 pt-3 max-h-[85%]"
          style={{ paddingBottom: Math.max(insets.bottom, 24) }}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Thanh gạt trang trí */}
          <View className="w-10 h-1 bg-outline rounded-full mx-auto mb-4" />

          {/* Header tiêu đề và nút đóng */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-[18px] font-hanken-extrabold text-white">
              Hướng dẫn nhận hàng
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface items-center justify-center border border-outline"
            >
              <Ionicons
                name="close"
                size={16}
                color={COLORS.onSurfaceVariant}
              />
            </TouchableOpacity>
          </View>

          {/* Thanh chuyển Tab phương thức dạng segmented control */}
          <View className="flex-row bg-surface rounded-xl p-1 border border-outline mb-5">
            {GUIDE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelectTab(tab.id)}
                  className={`flex-1 items-center justify-center py-2 rounded-lg ${
                    isActive
                      ? "bg-surface-highlight border border-outline"
                      : "bg-transparent"
                  }`}
                >
                  <Text
                    className={`text-[12px] font-hanken-bold ${
                      isActive ? "text-primary" : "text-on-surface-subtle"
                    }`}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Mô phỏng trực quan theo từng tab */}
            {activeTab === "otp" && (
              <View className="bg-surface rounded-2xl p-4 border border-outline mb-4 items-center">
                <Text className="text-[11px] font-geist text-on-surface-subtle uppercase tracking-widest mb-2.5">
                  Mã mở tủ gồm 6 chữ số
                </Text>
                <View className="flex-row gap-2">
                  {["8", "4", "2", "0", "9", "1"].map((char, i) => (
                    <View
                      key={i}
                      className="w-9 h-11 rounded-lg bg-surface-elevated border border-outline items-center justify-center"
                    >
                      <Text className="text-[16px] font-geist-bold text-white">
                        {char}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {activeTab === "qr" && (
              <View className="bg-surface rounded-2xl p-4 border border-outline mb-4 items-center">
                <View className="w-14 h-14 rounded-2xl border-2 border-dashed border-primary/60 items-center justify-center mb-2">
                  <Ionicons
                    name="qr-code-outline"
                    size={26}
                    color={COLORS.primary}
                  />
                </View>
                <Text className="text-[12px] font-geist text-on-surface-variant">
                  Camera nhận diện mã QR tự động trong 1 giây
                </Text>
              </View>
            )}

            {activeTab === "remote" && (
              <View className="bg-surface rounded-2xl p-4 border border-outline mb-4 items-center">
                <View className="flex-row items-center mb-1.5">
                  <Ionicons
                    name="bluetooth"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-[13px] font-hanken-bold text-white">
                    Kết nối tầm gần
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-on-surface-subtle text-center">
                  Khoảng cách hoạt động tối ưu dưới 5m so với trạm tủ
                </Text>
              </View>
            )}

            {activeTab === "share" && (
              <View className="bg-surface rounded-2xl p-4 border border-outline mb-4 items-center">
                <View className="flex-row items-center mb-1.5">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-[13px] font-hanken-bold text-white">
                    Gửi mã cho người nhận hộ
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-on-surface-subtle text-center">
                  Chia sẻ mã và không chia sẻ thông tin đăng nhập tài khoản.
                </Text>
              </View>
            )}

            {/* Danh sách các bước dạng Typography-led */}
            <View className="mb-4">
              {steps.map((step, index) => (
                <View
                  key={step.num}
                  className={`flex-row items-start py-3 ${
                    index < steps.length - 1
                      ? "border-b border-outlineVariant"
                      : ""
                  }`}
                >
                  <Text className="text-[14px] font-geist-bold text-primary mr-3.5 w-6">
                    {step.num}
                  </Text>
                  <View className="flex-1">
                    <Text className="text-[13px] font-hanken-bold text-white mb-0.5">
                      {step.action}
                    </Text>
                    <Text className="text-[12px] font-geist text-on-surface-variant leading-[17px]">
                      {step.detail}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Thông tin lưu kho chân trang */}
            <View className="flex-row items-center py-2 px-1">
              <Ionicons
                name="time-outline"
                size={14}
                color={COLORS.onSurfaceSubtle}
                style={{ marginRight: 6 }}
              />
              <Text className="text-[11px] font-geist text-on-surface-subtle flex-1">
                Lưu kho miễn phí 48 giờ · Đóng chặt cửa tủ sau khi lấy đồ
              </Text>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
