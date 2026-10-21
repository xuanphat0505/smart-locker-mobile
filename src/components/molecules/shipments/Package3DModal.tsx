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
import { ShipmentItem } from "@/store/useLockerStore";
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
  const insets = useSafeAreaInsets();
  const [selectedAngle, setSelectedAngle] = useState<PackageViewAngle>("auto");

  // Xử lý thay đổi góc nhìn 3D kèm phản hồi rung
  const handleSelectAngle = (angle: PackageViewAngle) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setSelectedAngle(angle);
  };

  // Đóng modal kiểm tra 3D kèm phản hồi rung
  const handleClose = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <Pressable className="flex-1 bg-black/60 justify-end" onPress={handleClose}>
        <Pressable
          className="bg-white rounded-t-[32px] border-t border-slate-100 px-5 pt-3 max-h-[92%]"
          style={{ paddingBottom: Math.max(insets.bottom, 20) }}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Thanh gạt trang trí kéo vuốt */}
          <View className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-3" />

          {/* Tiêu đề modal và nút đóng nhanh */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1 mr-2">
              <View className="flex-row items-center">
                <Text className="text-[18px] font-hanken-extrabold text-slate-900">
                  Package 3D Inspection
                </Text>
                <View className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                  <Text className="text-[10px] font-hanken-bold text-primary">
                    360°
                  </Text>
                </View>
              </View>
              <Text className="text-[12px] font-geist text-slate-400 mt-0.5">
                Virtual parcel verification • Locker {shipment.lockerCode || "01"}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center border border-slate-200"
            >
              <Ionicons name="close" size={16} color="#475569" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Khung vẽ 3D Studio Canvas */}
            <View className="mb-3">
              <Package3DBox
                carrier={shipment.carrier || "Shopee Express"}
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
              onPress={handleClose}
              className="w-full bg-[#111315] py-3.5 rounded-full items-center justify-center mb-1"
            >
              <Text className="text-[14px] font-hanken-extrabold text-white">
                Done
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
