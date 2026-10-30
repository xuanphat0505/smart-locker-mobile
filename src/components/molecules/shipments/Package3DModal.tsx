import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import { ShipmentItem } from "@/store/useLockerStore";
import { BottomSheetModal } from "@/components/molecules/common";
import { Package3DBox, PackageViewAngle } from "./Package3DBox";

interface Package3DModalProps {
  visible: boolean;
  onClose: () => void;
  shipment: ShipmentItem;
}

interface AngleTabItem {
  id: PackageViewAngle;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const VIEW_ANGLES: AngleTabItem[] = [
  { id: "auto", label: "360° Spin", icon: "sync" },
  { id: "iso", label: "Isometric", icon: "cube-outline" },
  { id: "front", label: "Front", icon: "square-outline" },
  { id: "top", label: "Top", icon: "arrow-down-circle-outline" },
];

// Modal hiển thị mô hình 3D tương tác của kiện hàng kèm thông số kích thước chi tiết
export function Package3DModal({
  visible,
  onClose,
  shipment,
}: Package3DModalProps) {
  const [selectedAngle, setSelectedAngle] = useState<PackageViewAngle>("auto");

  // Xử lý thay đổi góc nhìn 3D kèm phản hồi rung
  const handleSelectAngle = (angle: PackageViewAngle) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setSelectedAngle(angle);
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      tag="360° view"
      title="Package 3D Inspection"
      subtitle={`Virtual parcel verification • Locker ${shipment.lockerCode || "01"}`}
      showCloseButton
      maxHeightClass="max-h-[92%]"
    >
      {({ dismiss }) => (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Khung vẽ 3D Studio Canvas */}
          <View className="mb-3">
            <Package3DBox
              carrier={shipment.carrier || "Other"}
              trackingCode={shipment.trackingCode}
              viewAngle={selectedAngle}
              autoRotate={selectedAngle === "auto"}
              height={230}
            />
          </View>

          {/* Thanh điều khiển góc nhìn 3D dạng segmented tabs */}
          <View className="flex-row bg-slate-100 rounded-xl p-1 mb-4">
            {VIEW_ANGLES.map((tab) => {
              const isActive = selectedAngle === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.75}
                  onPress={() => handleSelectAngle(tab.id)}
                  className={`flex-1 flex-row items-center justify-center py-2 rounded-lg border ${
                    isActive
                      ? "bg-white border-slate-200/80"
                      : "bg-transparent border-transparent"
                  }`}
                >
                  <Ionicons
                    name={tab.icon}
                    size={13}
                    color={isActive ? COLORS.primary : "#64748B"}
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    className={`text-[11px] font-hanken-bold ${
                      isActive ? "text-primary" : "text-slate-500"
                    }`}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bảng chi tiết quy cách đóng gói và kích thước kiện hàng */}
          <View className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 mb-3">
            <Text className="text-[11px] font-geist text-slate-400 uppercase tracking-wider mb-2.5">
              Physical Specifications
            </Text>

            <View className="flex-row flex-wrap justify-between gap-y-2.5">
              <View className="w-[48%] bg-white p-2.5 rounded-xl border border-slate-200/60">
                <Text className="text-[10px] font-geist text-slate-400 uppercase">
                  Dimensions
                </Text>
                <Text className="text-[13px] font-hanken-bold text-slate-800 mt-0.5">
                  {shipment.dimensions || "25 × 18 × 12 cm"}
                </Text>
              </View>

              <View className="w-[48%] bg-white p-2.5 rounded-xl border border-slate-200/60">
                <Text className="text-[10px] font-geist text-slate-400 uppercase">
                  Weight
                </Text>
                <Text className="text-[13px] font-hanken-bold text-slate-800 mt-0.5">
                  {shipment.weight || "1.2 kg"}
                </Text>
              </View>

              <View className="w-[48%] bg-white p-2.5 rounded-xl border border-slate-200/60">
                <Text className="text-[10px] font-geist text-slate-400 uppercase">
                  Slot Size
                </Text>
                <Text className="text-[13px] font-hanken-bold text-slate-800 mt-0.5">
                  Tier {shipment.lockerSize || "M"} (Standard)
                </Text>
              </View>

              <View className="w-[48%] bg-white p-2.5 rounded-xl border border-slate-200/60">
                <Text className="text-[10px] font-geist text-slate-400 uppercase">
                  Carrier
                </Text>
                <Text
                  className="text-[13px] font-hanken-bold text-slate-800 mt-0.5"
                  numberOfLines={1}
                >
                  {shipment.carrier || "Sending Express"}
                </Text>
              </View>
            </View>
          </View>

          {/* Thông báo kiểm định niêm phong an toàn */}
          <View className="flex-row items-center bg-emerald-50 rounded-xl p-3 border border-emerald-100 mb-4">
            <Ionicons
              name="shield-checkmark"
              size={16}
              color="#059669"
              style={{ marginRight: 8 }}
            />
            <Text className="text-[11px] font-geist text-emerald-800 flex-1">
              Parcel sealed and tamper-evident condition verified by smart locker sensors.
            </Text>
          </View>

          {/* Phím bấm hoàn tất kiểm tra */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={dismiss}
            className="w-full bg-[#111315] py-3.5 rounded-full items-center justify-center mb-1"
          >
            <Text className="text-[14px] font-hanken-extrabold text-white">
              Done
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </BottomSheetModal>
  );
}
