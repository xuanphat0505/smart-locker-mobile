import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { BottomSheetModal } from "@/components/molecules/common";
import { useMyInvoices } from "@/hooks/payment/useMyInvoices";
import { formatCurrency, formatDateTime } from "@/utils/format";
import { Invoice, InvoiceStatus, SubscriptionReceipt } from "@/types";
import { EInvoiceLink } from "./EInvoiceLink";

type HistoryTab = "parcels" | "pass";

export interface PaymentHistoryModalProps {
  visible: boolean;
  onClose: () => void;
}

// Nhãn và màu hiển thị theo trạng thái hóa đơn
const STATUS_STYLE: Record<
  InvoiceStatus,
  { label: string; box: string; text: string }
> = {
  UNPAID: {
    label: "Unpaid",
    box: "bg-red-50 border-red-200",
    text: "text-red-700",
  },
  PARTIAL: {
    label: "Partial",
    box: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
  },
  PAID: {
    label: "Paid",
    box: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
  },
};

// Một dòng nhãn và giá trị trong thẻ hóa đơn
const AmountRow: React.FC<{ label: string; value: string; bold?: boolean }> = ({
  label,
  value,
  bold,
}) => (
  <View className="flex-row justify-between mt-1">
    <Text className="text-[12px] font-geist text-slate-500">{label}</Text>
    <Text
      className={`text-[12px] ${bold ? "font-hanken-extrabold text-slate-900" : "font-geist-semibold text-slate-700"}`}
    >
      {value}
    </Text>
  </View>
);

// Thẻ hóa đơn của một kiện hàng, bấm để mở rộng xem từng lần thanh toán
const InvoiceCard: React.FC<{ invoice: Invoice; asOf: string | null }> = ({
  invoice,
  asOf,
}) => {
  const [expanded, setExpanded] = useState(false);
  const style = STATUS_STYLE[invoice.status];
  const pending = invoice.pendingPayment;
  const location = [
    invoice.boxNumber ? `Box ${invoice.boxNumber}` : null,
    invoice.lockerName,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <View className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-100">
      <View className="flex-row items-center justify-between">
        <Text className="text-[14px] font-hanken-extrabold text-slate-900 flex-1 mr-2">
          {invoice.trackingNumber}
        </Text>
        <View className={`px-2 py-0.5 rounded-full border ${style.box}`}>
          <Text className={`text-[10px] font-geist-semibold ${style.text}`}>
            {style.label}
          </Text>
        </View>
      </View>
      {location ? (
        <Text className="text-[11px] font-geist text-slate-400 mt-0.5">
          {location}
        </Text>
      ) : null}

      <View className="mt-2">
        <AmountRow label="Total" value={formatCurrency(invoice.totalFee)} />
        <AmountRow label="Paid" value={formatCurrency(invoice.paidAmount)} />
        {invoice.receivedPendingAmount > 0 ? (
          <AmountRow
            label="Received (not enough)"
            value={formatCurrency(invoice.receivedPendingAmount)}
          />
        ) : null}
        {invoice.dueAmount > 0 ? (
          <AmountRow
            label="Due"
            value={formatCurrency(invoice.dueAmount)}
            bold
          />
        ) : null}
      </View>

      {pending && pending.remainingAmount > 0 && invoice.receivedPendingAmount > 0 ? (
        <Text className="text-[11px] font-geist text-amber-700 mt-2">
          Transfer {formatCurrency(pending.remainingAmount)} more with the
          content {pending.transferContent}
        </Text>
      ) : pending ? (
        <Text className="text-[11px] font-geist text-slate-500 mt-2">
          Awaiting payment · Order #{pending.orderCode}
        </Text>
      ) : null}

      {invoice.overpaidAmount > 0 ? (
        <Text className="text-[11px] font-geist text-slate-500 mt-2">
          You transferred {formatCurrency(invoice.overpaidAmount)} extra.
          Contact building management.
        </Text>
      ) : null}
      {invoice.needsRefundReview && invoice.overpaidAmount === 0 ? (
        <Text className="text-[11px] font-geist text-slate-500 mt-2">
          Some money was received but not applied. Contact building management.
        </Text>
      ) : null}

      {invoice.dueAmount > 0 && asOf ? (
        <Text className="text-[10px] font-geist text-slate-400 mt-2">
          As of {formatDateTime(asOf)}
        </Text>
      ) : null}

      {invoice.payments.length > 0 ? (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setExpanded((prev) => !prev)}
          className="flex-row items-center mt-2 pt-2 border-t border-slate-200/60"
        >
          <Text className="text-[11px] font-geist-semibold text-slate-500 mr-1">
            {invoice.payments.length} payment
            {invoice.payments.length > 1 ? "s" : ""}
          </Text>
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={12}
            color={COLORS.onSurfaceSubtle}
          />
        </TouchableOpacity>
      ) : null}

      {expanded
        ? invoice.payments.map((payment) => (
            <View key={`${payment.orderCode}-${payment.status}`} className="mt-1.5">
              <View className="flex-row justify-between">
                <Text className="text-[11px] font-geist text-slate-400">
                  #{payment.orderCode}
                  {payment.status === "RECEIVED_PENDING" ? " (not enough)" : ""}
                  {payment.paidAt ? ` · ${formatDateTime(payment.paidAt)}` : ""}
                </Text>
                <Text className="text-[11px] font-geist-semibold text-slate-600">
                  {formatCurrency(payment.amount)}
                </Text>
              </View>
              <EInvoiceLink eInvoice={payment.eInvoice} />
            </View>
          ))
        : null}
    </View>
  );
};

// Thẻ biên nhận một lần mua hoặc gia hạn gói tháng
const PassReceiptCard: React.FC<{ receipt: SubscriptionReceipt }> = ({
  receipt,
}) => (
  <View className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-100">
    <View className="flex-row justify-between">
      <Text className="text-[14px] font-hanken-extrabold text-slate-900">
        Parcelyn Pass
      </Text>
      <Text className="text-[14px] font-hanken-extrabold text-slate-900">
        {formatCurrency(receipt.amount)}
      </Text>
    </View>
    <Text className="text-[11px] font-geist text-slate-400 mt-1">
      Order #{receipt.orderCode}
      {receipt.paidAt ? ` · ${formatDateTime(receipt.paidAt)}` : ""}
    </Text>
    <EInvoiceLink eInvoice={receipt.eInvoice} />
  </View>
);

// Thanh chọn giữa hóa đơn kiện hàng và biên nhận gói tháng
const HistoryTabs: React.FC<{
  active: HistoryTab;
  parcelCount: number;
  passCount: number;
  onChange: (tab: HistoryTab) => void;
}> = ({ active, parcelCount, passCount, onChange }) => (
  <View className="flex-row bg-slate-100 rounded-xl p-1 mb-3">
    {(
      [
        { id: "parcels", label: `Parcel fees (${parcelCount})` },
        { id: "pass", label: `Monthly pass (${passCount})` },
      ] as const
    ).map((tab) => (
      <TouchableOpacity
        key={tab.id}
        activeOpacity={0.8}
        onPress={() => onChange(tab.id)}
        className={`flex-1 py-2 rounded-lg items-center ${active === tab.id ? "bg-white" : ""}`}
      >
        <Text
          className={`text-[12px] ${active === tab.id ? "font-hanken-bold text-slate-900" : "font-geist text-slate-500"}`}
        >
          {tab.label}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

// Hộp thoại hiển thị hóa đơn phí lưu kho theo từng kiện hàng và biên nhận gói tháng của cư dân
export const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    invoices,
    receipts,
    asOf,
    loading,
    loadingMore,
    refreshing,
    error,
    reload,
    loadMore,
  } = useMyInvoices();

  // Tự động tải lại hóa đơn mỗi khi mở hộp thoại
  useEffect(() => {
    if (visible) {
      setTab("parcels");
      reload();
    }
  }, [visible, reload]);

  const [tab, setTab] = useState<HistoryTab>("parcels");
  const isEmpty = invoices.length === 0 && receipts.length === 0;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      tag="BILLING"
      title="Billing History"
      showCloseButton
      maxHeightClass="max-h-[85%]"
    >
      {({ dismiss }) => (
        <>
          {loading ? (
            <View className="py-16 items-center justify-center">
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text className="text-[13px] font-geist text-slate-400 mt-3">
                Loading invoices...
              </Text>
            </View>
          ) : error && isEmpty ? (
            <View className="py-16 items-center justify-center">
              <Ionicons name="cloud-offline-outline" size={32} color={COLORS.onSurfaceSubtle} />
              <Text className="text-[13px] font-geist text-slate-500 mt-3 text-center px-6">
                {error}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => reload()}
                className="mt-4 px-5 py-2.5 rounded-xl bg-slate-900"
              >
                <Text className="text-[13px] font-hanken-bold text-white">
                  Try again
                </Text>
              </TouchableOpacity>
            </View>
          ) : isEmpty ? (
            <View className="py-16 items-center justify-center">
              <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-3">
                <Ionicons name="receipt-outline" size={28} color={COLORS.onSurfaceSubtle} />
              </View>
              <Text className="text-[15px] font-hanken-extrabold text-slate-800">
                No fees so far
              </Text>
              <Text className="text-[12px] font-geist text-slate-400 mt-1 text-center px-6">
                Parcels are free to store for the first hours. Invoices appear
                here when a storage fee applies.
              </Text>
            </View>
          ) : (
            <>
              <HistoryTabs
                active={tab}
                parcelCount={invoices.length}
                passCount={receipts.length}
                onChange={setTab}
              />
              {tab === "parcels" ? (
                <FlatList
                  style={{ maxHeight: 420 }}
                  data={invoices}
                  keyExtractor={(item) => item.packageId}
                  renderItem={({ item }) => (
                    <InvoiceCard invoice={item} asOf={asOf} />
                  )}
                  showsVerticalScrollIndicator={false}
                  refreshing={refreshing}
                  onRefresh={() => reload(true)}
                  onEndReached={loadMore}
                  onEndReachedThreshold={0.4}
                  ListEmptyComponent={
                    <Text className="text-[12px] font-geist text-slate-400 text-center py-10">
                      No parcel fees so far.
                    </Text>
                  }
                  ListFooterComponent={
                    loadingMore ? (
                      <ActivityIndicator
                        color={COLORS.primary}
                        className="py-3"
                      />
                    ) : null
                  }
                />
              ) : (
                <FlatList
                  style={{ maxHeight: 420 }}
                  data={receipts}
                  keyExtractor={(item) => String(item.orderCode)}
                  renderItem={({ item }) => <PassReceiptCard receipt={item} />}
                  showsVerticalScrollIndicator={false}
                  refreshing={refreshing}
                  onRefresh={() => reload(true)}
                  ListEmptyComponent={
                    <Text className="text-[12px] font-geist text-slate-400 text-center py-10">
                      No monthly pass purchases yet.
                    </Text>
                  }
                />
              )}
            </>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={dismiss}
            className="w-full bg-slate-900 rounded-2xl py-3.5 items-center justify-center mt-2"
          >
            <Text className="text-[14px] font-hanken-bold text-white">
              Close
            </Text>
          </TouchableOpacity>
        </>
      )}
    </BottomSheetModal>
  );
};
