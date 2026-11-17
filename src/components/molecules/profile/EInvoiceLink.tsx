import React from "react";
import { Linking, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/theme";
import { EInvoiceInfo } from "@/types";

interface EInvoiceLinkProps {
  eInvoice?: EInvoiceInfo;
}

// Chỉ chấp nhận đường dẫn https trước khi mở bằng trình duyệt
const isHttpsUrl = (url?: string): url is string =>
  !!url && /^https:\/\//i.test(url);

// Mở file PDF hóa đơn điện tử trong trình duyệt tích hợp của ứng dụng để xem trước
const openInvoicePdf = (pdfUrl: string) => {
  Linking.openURL(pdfUrl) 
};

// Nút xem hóa đơn điện tử khi đã có PDF, hiển thị trạng thái đang chuẩn bị khi hóa đơn chưa phát hành xong
export const EInvoiceLink: React.FC<EInvoiceLinkProps> = ({ eInvoice }) => {
  if (!eInvoice) return null;

  const { pdfUrl } = eInvoice;
  if (isHttpsUrl(pdfUrl)) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => openInvoicePdf(pdfUrl)}
        className="flex-row items-center mt-1"
      >
        <Ionicons name="document-text-outline" size={13} color={COLORS.primary} />
        <Text className="text-[11px] font-geist-semibold text-primary ml-1">
          View invoice{eInvoice.invoiceNumber ? ` ${eInvoice.invoiceNumber}` : ""}
        </Text>
      </TouchableOpacity>
    );
  }

  if (eInvoice.status === "PROCESSING") {
    return (
      <Text className="text-[11px] font-geist text-slate-400 mt-1">
        Preparing invoice...
      </Text>
    );
  }

  return null;
};
