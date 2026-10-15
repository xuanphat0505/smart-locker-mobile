import React, { useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "react-native";
import type { BarcodeType } from "expo-camera";
import { CameraScannerOverlay } from "@/components/organisms/CameraScannerOverlay";
import {
  parseTrackingCode,
  type TrackingParseResult,
} from "@/utils/tracking.util";

interface TrackingScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onResult: (result: TrackingParseResult) => void;
}

// Loại mã được bật khi quét nhãn vận đơn: mã vạch của mã vận đơn và mã QR trên nhãn
const TRACKING_BARCODE_TYPES: BarcodeType[] = ["code128", "code39", "qr"];

const DEFAULT_HINT = "Point the camera at the tracking barcode on the label";
const REJECT_REPEAT_WINDOW_MS = 4000;

// Modal toàn màn hình quét nhãn vận đơn, trả kết quả khi mã có dạng mã vận đơn và gợi ý hãng nếu nhận ra
export const TrackingScannerModal: React.FC<TrackingScannerModalProps> = ({
  visible,
  onClose,
  onResult,
}) => {
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const lastRejectedRef = useRef<{ raw: string; at: number } | null>(null);

  // Xóa thông báo lỗi cũ mỗi lần mở lại màn quét
  useEffect(() => {
    if (visible) {
      setErrorHint(null);
      lastRejectedRef.current = null;
    }
  }, [visible]);

  // Phân tích mã vừa quét, trả kết quả nếu khớp hãng, ngược lại báo lỗi ngay trong khung quét
  const handleScan = useCallback(
    (raw: string, _mode: unknown, rawType?: string) => {
      if (__DEV__) {
        console.log("[TrackingScan] type:", rawType, "data:", raw);
      }

      const result = parseTrackingCode(raw);
      if (result) {
        lastRejectedRef.current = null;
        setErrorHint(null);
        onResult(result);
        return;
      }

      // Bỏ qua khi cùng một mã không hợp lệ vẫn nằm trong khung ngắm để không báo lỗi liên tục
      const now = Date.now();
      const last = lastRejectedRef.current;
      if (last && last.raw === raw && now - last.at < REJECT_REPEAT_WINDOW_MS) {
        return;
      }
      lastRejectedRef.current = { raw, at: now };

      setErrorHint(
        __DEV__
          ? `Not a supported tracking code [${rawType}]: ${raw}`
          : "Not a supported tracking code. Scan the tracking barcode or enter it manually.",
      );
    },
    [onResult],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <CameraScannerOverlay
        barcodeTypes={TRACKING_BARCODE_TYPES}
        title="Scan Tracking Code"
        hint={errorHint ?? DEFAULT_HINT}
        hintIsError={errorHint !== null}
        manualLabel="Enter tracking number manually"
        onScanSuccess={handleScan}
        onClose={onClose}
        onManualInputPress={onClose}
      />
    </Modal>
  );
};
