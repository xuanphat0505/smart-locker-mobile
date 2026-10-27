import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { BankApp, POPULAR_BANK_APPS } from "@/constants/bankApps";

export interface BankAppSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectBank: (bank: BankApp) => void;
  installedBanks?: BankApp[];
  selectedBankId?: string;
}

// Hộp thoại lựa chọn ứng dụng ngân hàng hoặc ví điện tử để mở chuyển khoản tự động
export const BankAppSelectorModal: React.FC<BankAppSelectorModalProps> = ({
  visible,
  onClose,
  onSelectBank,
  installedBanks = [],
  selectedBankId,
}) => {
  // Xử lý khi người dùng chọn một ứng dụng ngân hàng cụ thể
  const handleSelect = (bank: BankApp) => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    onSelectBank(bank);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-end sm:justify-center items-center px-0 sm:px-4">
        <View className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[85%]">
          {/* Tiêu đề modal và nút đóng */}
          <View className="flex-row items-center justify-between mb-2">
            <View>
              <Text className="text-[11px] font-geist-bold text-primary uppercase tracking-wider">
                APP-TO-APP DEEPLINK
              </Text>
              <Text className="text-[17px] font-hanken-extrabold text-slate-900">
                Select Payment App
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <Ionicons name="close" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text className="text-[12px] font-geist text-slate-500 mb-4">
            Open your banking app with pre-filled account number, amount, and transfer memo.
          </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Nhóm ứng dụng đã phát hiện cài đặt trên máy */}
            {installedBanks.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center mb-2.5">
                  <Ionicons name="checkmark-circle" size={15} color="#059669" />
                  <Text className="text-[12px] font-hanken-bold text-slate-800 ml-1.5">
                    Installed on your device
                  </Text>
                </View>

                <View className="gap-2">
                  {installedBanks.map((bank) => (
                    <TouchableOpacity
                      key={`installed-${bank.id}`}
                      activeOpacity={0.75}
                      onPress={() => handleSelect(bank)}
                      className={`flex-row items-center justify-between p-3 rounded-2xl border ${
                        selectedBankId === bank.id
                          ? "bg-slate-100/80 border-primary"
                          : "bg-slate-50 border-slate-200/80"
                      }`}
                    >
                      <View className="flex-row items-center flex-1">
                        <View
                          style={{ backgroundColor: bank.color }}
                          className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                        >
                          <Text className="text-white text-[11px] font-hanken-extrabold">
                            {bank.shortName}
                          </Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-[13px] font-hanken-bold text-slate-900">
                            {bank.name}
                          </Text>
                          <Text className="text-[11px] font-geist text-emerald-600 font-medium">
                            Instant open & pre-fill
                          </Text>
                        </View>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Danh sách toàn bộ ngân hàng và ví điện tử phổ biến */}
            <View className="mb-2">
              <Text className="text-[12px] font-hanken-bold text-slate-700 mb-2.5">
                {installedBanks.length > 0 ? "Other Banking Apps" : "Supported Banking Apps"}
              </Text>

              <View className="grid grid-cols-2 gap-2">
                {POPULAR_BANK_APPS.filter(
                  (b) => !installedBanks.some((ib) => ib.id === b.id)
                ).map((bank) => (
                  <TouchableOpacity
                    key={bank.id}
                    activeOpacity={0.75}
                    onPress={() => handleSelect(bank)}
                    className="flex-row items-center p-3 rounded-2xl bg-slate-50 border border-slate-200/70"
                  >
                    <View
                      style={{ backgroundColor: bank.color }}
                      className="w-9 h-9 rounded-xl items-center justify-center mr-2.5"
                    >
                      <Text className="text-white text-[10px] font-hanken-extrabold">
                        {bank.shortName}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-[12px] font-hanken-bold text-slate-900"
                        numberOfLines={1}
                      >
                        {bank.name}
                      </Text>
                      <Text className="text-[10px] font-geist text-slate-400">
                        {bank.isWallet ? "E-Wallet" : "Bank App"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
