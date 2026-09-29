import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/theme";
import { useSwipeDownModal } from "@/hooks/useSwipeDownModal";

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
  { id: "otp", label: "OTP Code" },
  { id: "qr", label: "QR Scan" },
  { id: "remote", label: "Remote Unlock" },
  { id: "share", label: "Share Access" },
];

const GUIDE_STEPS: Record<GuideTabType, StepItem[]> = {
  otp: [
    {
      num: "01",
      action: "Get 6-Digit Pickup Code",
      detail:
        "View the OTP in your shipment details or notifications sent to your phone.",
    },
    {
      num: "02",
      action: "Enter Code on Kiosk Screen",
      detail: "Tap the station screen, select Pickup, and accurately enter your OTP.",
    },
    {
      num: "03",
      action: "Retrieve Parcel & Close Door",
      detail:
        "The locker door pops open automatically. Collect your parcel and firmly push the door shut.",
    },
  ],
  qr: [
    {
      num: "01",
      action: "Open QR Scanner in App",
      detail:
        "Tap the camera QR scanner shortcut icon on the app home screen.",
    },
    {
      num: "02",
      action: "Point Camera at Kiosk Screen",
      detail:
        "Scan the dynamic QR code displayed on the station screen to unlock your locker slot.",
    },
  ],
  remote: [
    {
      num: "01",
      action: "Stand Near Locker Station",
      detail: "Enable Bluetooth and stay within 5 meters of the smart locker station.",
    },
    {
      num: "02",
      action: "Tap Unlock in Shipment Details",
      detail:
        "The system sends a direct Bluetooth unlock command to open your compartment.",
    },
  ],
  share: [
    {
      num: "01",
      action: "Share Pickup Access",
      detail: "Open the required shipment and generate a secure one-time pickup pass.",
    },
    {
      num: "02",
      action: "Send Pass to Contact",
      detail:
        "Your representative enters the shared code at the kiosk to collect the parcel on your behalf.",
    },
  ],
};

// Hộp thoại hướng dẫn quy trình nhận kiện hàng với bố cục tối giản chuẩn typography
export function GuideModal({ visible, onClose }: GuideModalProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<GuideTabType>("otp");

  const { translateY, backdropOpacity, handleDismiss, panHandlers } =
    useSwipeDownModal({ visible, onClose });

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
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View className="flex-1 justify-end">
        {/* Lớp nền mờ đồng bộ độ mờ theo khoảng cách kéo */}
        <Animated.View
          style={{ opacity: backdropOpacity }}
          className="absolute inset-0 bg-black"
          pointerEvents="none"
        />

        {/* Vùng bấm ra ngoài để đóng hộp thoại */}
        <Pressable className="flex-1" onPress={handleDismiss} />

        {/* Khung nội dung hộp thoại hỗ trợ dịch chuyển theo cử chỉ vuốt */}
        <Animated.View
          style={[
            { transform: [{ translateY }] },
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          className="bg-white rounded-t-[28px] border-t border-slate-100 px-5 pt-3 max-h-[85%]"
        >
          {/* Vùng thanh gạt hỗ trợ cử chỉ vuốt kéo xuống để đóng */}
          <View
            {...panHandlers}
            className="w-full py-2.5 items-center justify-center -mt-1 mb-2"
          >
            <View className="w-10 h-1 bg-slate-200 rounded-full" />
          </View>

          {/* Header tiêu đề và nút đóng */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-[18px] font-hanken-extrabold text-slate-900">
              Pickup User Guide
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleDismiss}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200"
            >
              <Ionicons
                name="close"
                size={16}
                color="#475569"
              />
            </TouchableOpacity>
          </View>

          {/* Thanh chuyển Tab phương thức dạng segmented control */}
          <View className="flex-row bg-slate-100 rounded-xl p-1 mb-4">
            {GUIDE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelectTab(tab.id)}
                  className={`flex-1 items-center justify-center py-2 rounded-lg border ${
                    isActive
                      ? "bg-white border-slate-200/80"
                      : "bg-transparent border-transparent"
                  }`}
                >
                  <Text
                    className={`text-[12px] font-hanken-bold ${
                      isActive ? "text-primary" : "text-slate-500"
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
              <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 items-center">
                <Text className="text-[11px] font-geist text-slate-400 uppercase tracking-widest mb-2.5">
                  6-Digit Locker Access Code
                </Text>
                <View className="flex-row gap-2">
                  {["8", "4", "2", "0", "9", "1"].map((char, i) => (
                    <View
                      key={i}
                      className="w-9 h-11 rounded-lg bg-white border border-slate-200 items-center justify-center"
                    >
                      <Text className="text-[16px] font-geist-bold text-slate-900">
                        {char}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {activeTab === "qr" && (
              <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 items-center">
                <View className="w-14 h-14 rounded-2xl border-2 border-dashed border-primary/60 items-center justify-center mb-2 bg-blue-50/50">
                  <Ionicons
                    name="qr-code-outline"
                    size={26}
                    color={COLORS.primary}
                  />
                </View>
                <Text className="text-[12px] font-geist text-slate-600">
                  Instant camera auto-recognition within 1 second
                </Text>
              </View>
            )}

            {activeTab === "remote" && (
              <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 items-center">
                <View className="flex-row items-center mb-1.5">
                  <Ionicons
                    name="bluetooth"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Proximity Connection
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-slate-500 text-center">
                  Optimal operating range within 5 meters of the locker station
                </Text>
              </View>
            )}

            {activeTab === "share" && (
              <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 items-center">
                <View className="flex-row items-center mb-1.5">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-[14px] font-hanken-bold text-slate-900">
                    Authorized Representative Pickup
                  </Text>
                </View>
                <Text className="text-[12px] font-geist text-slate-500 text-center">
                  Share access codes securely without sharing account login credentials.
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
                      ? "border-b border-slate-100"
                      : ""
                  }`}
                >
                  <Text className="text-[14px] font-geist-bold text-primary mr-3.5 w-6">
                    {step.num}
                  </Text>
                  <View className="flex-1">
                    <Text className="text-[14px] font-hanken-bold text-slate-900 mb-0.5">
                      {step.action}
                    </Text>
                    <Text className="text-[12px] font-geist text-slate-500 leading-[18px]">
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
                color="#94A3B8"
                style={{ marginRight: 6 }}
              />
              <Text className="text-[11px] font-geist text-slate-400 flex-1">
                Free 48-hour storage · Firmly close locker door after collecting parcel
              </Text>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
