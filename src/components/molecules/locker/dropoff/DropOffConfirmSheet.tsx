import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomSheetModal } from "@/components/molecules/common";
import { GlowButton } from "@/components/atoms/GlowButton";
import { COLORS } from "@/constants/theme";
import type { ActiveDeliveryDraft } from "@/types/shipment.interface";

interface DropOffConfirmSheetProps {
  visible: boolean;
  draft: ActiveDeliveryDraft;
  onClose: () => void;
  onConfirm: () => void;
}

interface SummaryRowProps {
  label: string;
  value: string;
  isLast?: boolean;
}

// Một dòng thông tin trong bảng tóm tắt: nhãn bên trái, giá trị bên phải
const SummaryRow: React.FC<SummaryRowProps> = ({ label, value, isLast }) => (
  <View
    className={`flex-row justify-between items-start py-2.5 ${isLast ? "" : "border-b border-slate-100"}`}
  >
    <Text className="text-[13px] font-hanken text-slate-500 mr-3">{label}</Text>
    <Text className="text-[13px] font-geist-semibold text-slate-900 flex-1 text-right">
      {value}
    </Text>
  </View>
);

// Hộp thoại đáy cho tài xế đối chiếu người nhận, mã vận đơn và ngăn tủ lần cuối trước khi mở cửa ngăn
export const DropOffConfirmSheet: React.FC<DropOffConfirmSheetProps> = ({
  visible,
  draft,
  onClose,
  onConfirm,
}) => {
  const note = draft.note?.trim();

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Confirm Drop-off"
      subtitle="Check the details below before the compartment opens"
    >
      {/* Khối người nhận được làm nổi bật vì nhầm người nhận là lỗi khó sửa nhất */}
      <View className="flex-row items-center bg-slate-50 rounded-2xl p-3 border border-slate-100 mb-3">
        <View className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 mr-3">
          <Ionicons name="person-outline" size={18} color={COLORS.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-hanken-bold text-slate-900">
            {draft.receiverName}
          </Text>
          <Text className="text-[12px] font-geist text-slate-500 mt-0.5">
            Unit {draft.apartment} · {draft.receiverPhone}
          </Text>
        </View>
      </View>

      {/* Bảng tóm tắt thông tin kiện hàng và ngăn tủ sẽ mở */}
      <View className="mb-5">
        <SummaryRow label="Tracking Number" value={draft.trackingId.trim()} />
        <SummaryRow label="Carrier" value={draft.carrier} />
        <SummaryRow
          label="Compartment"
          value={`Box #${draft.selectedLockerCode} · Size ${draft.packageSize}`}
          isLast={!note}
        />
        {!!note && <SummaryRow label="Note" value={note} isLast />}
      </View>

      <GlowButton
        title="Confirm & Open Compartment"
        onPress={onConfirm}
        variant="primary"
        size="lg"
        rightIcon={<Ionicons name="lock-open" size={20} color={COLORS.onPrimary} />}
      />
      <GlowButton
        title="Edit Details"
        onPress={onClose}
        variant="secondary"
        size="md"
        className="mt-2.5"
      />
    </BottomSheetModal>
  );
};
