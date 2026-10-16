import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import { useLockerStore } from "@/store/useLockerStore";
import { CameraScannerOverlay, type ScanMode } from "@/components/organisms";
import { GlowButton } from "@/components/atoms";
import { COLORS } from "@/constants/theme";
import { showSuccessToast, showErrorToast } from "@/config/toastConfig";

// Một trạm tủ shipper đã quét hoặc nhập thành công, dùng để gợi ý lại ở lần sau
interface RecentLocker {
  code: string;
  name?: string;
  lastUsedAt: number;
}

// Số trạm tủ gần đây được giữ lại và khóa lưu trong SecureStore
const MAX_RECENT_LOCKERS = 3;
const RECENT_LOCKERS_KEY = "RECENT_LOCKERS";

// Đưa trạm tủ vừa dùng lên đầu danh sách, bỏ bản trùng mã và chỉ giữ số lượng tối đa
function addRecentLocker(
  list: RecentLocker[],
  entry: RecentLocker,
): RecentLocker[] {
  const normalizedCode = entry.code.trim().toUpperCase();
  const others = list.filter(
    (item) => item.code.trim().toUpperCase() !== normalizedCode,
  );
  return [{ ...entry, code: normalizedCode }, ...others].slice(
    0,
    MAX_RECENT_LOCKERS,
  );
}

// Đọc danh sách đã lưu dạng JSON, bỏ qua dữ liệu hỏng hoặc sai cấu trúc thay vì làm lỗi màn hình
function parseRecentLockers(raw: string | null): RecentLocker[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is RecentLocker =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as RecentLocker).code === "string" &&
          (item as RecentLocker).code.trim().length > 0 &&
          typeof (item as RecentLocker).lastUsedAt === "number",
      )
      .slice(0, MAX_RECENT_LOCKERS);
  } catch {
    return [];
  }
}

// Màn hình Quét Mã Trạm Tủ độc lập dành cho Tài Xế Shipper (Guest Drop-off)
export default function ShipperScanLockerScreen() {
  const router = useRouter();
  const { updateDraft, fetchLockerByCode, fetchLockerBoxes } = useLockerStore();

  const [manualModalVisible, setManualModalVisible] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const hasNavigatedRef = useRef(false);
  const [recentLockers, setRecentLockers] = useState<RecentLocker[]>([]);
  const latestRecentRef = useRef<RecentLocker[]>([]);

  // Nạp danh sách trạm tủ gần đây khi màn hình mở; lỗi đọc được coi như chưa có trạm nào
  useEffect(() => {
    let cancelled = false;
    SecureStore.getItemAsync(RECENT_LOCKERS_KEY)
      .then((raw) => {
        if (cancelled) return;
        const loaded = parseRecentLockers(raw);
        latestRecentRef.current = loaded;
        setRecentLockers(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Ghi nhận trạm tủ vừa xác thực thành công: cập nhật giao diện ngay và lưu nền, lỗi lưu không chặn luồng chính
  const rememberLocker = (locker: { code: string; name?: string }) => {
    const next = addRecentLocker(latestRecentRef.current, {
      code: locker.code,
      name: locker.name,
      lastUsedAt: Date.now(),
    });
    latestRecentRef.current = next;
    setRecentLockers(next);
    SecureStore.setItemAsync(RECENT_LOCKERS_KEY, JSON.stringify(next)).catch(
      () => {},
    );
  };

  // Khôi phục trạng thái sẵn sàng quét khi người dùng quay lại màn hình này
  useFocusEffect(
    useCallback(() => {
      hasNavigatedRef.current = false;
      setIsProcessing(false);
    }, [])
  );

  // Xử lý khi quét mã QR trạm tủ thành công
  const handleScanSuccess = async (rawData: string, _mode: ScanMode) => {
    if (hasNavigatedRef.current || isProcessing) return;
    hasNavigatedRef.current = true;
    setIsProcessing(true);

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    const trimmed = rawData.trim();
    let stationCode = "";

    if (trimmed.includes(":")) {
      const parts = trimmed.split(":");
      stationCode = parts[0].trim().toUpperCase();
    } else if (trimmed.startsWith("smartlocker://")) {
      try {
        const url = new URL(trimmed);
        const pathParts = url.pathname.replace(/^\//, "").split("/");
        stationCode = pathParts[pathParts.length - 1]?.toUpperCase() || "";
      } catch {
        stationCode = trimmed.toUpperCase();
      }
    } else {
      stationCode = trimmed.toUpperCase();
    }

    const locker = await fetchLockerByCode(stationCode);

    if (!locker) {
      showErrorToast(
        "Locker Not Found",
        `No locker station with code "${stationCode}" exists in the system`,
      );
      hasNavigatedRef.current = false;
      setIsProcessing(false);
      return;
    }

    // Ghi nhớ mã trạm do máy chủ trả về (đã chuẩn hóa) để gợi ý lại ở các lần sau
    rememberLocker({ code: locker.code, name: locker.name });

    await fetchLockerBoxes(stationCode);
    updateDraft({
      lockerCode: stationCode,
      carrier: "Shopee Xpress",
    });

    showSuccessToast(
      "Locker Recognized",
      `${locker.name} (${locker.code})`,
    );

    // Chuyển trang và giữ nguyên cờ hasNavigatedRef để chống quét lặp trong quá trình chuyển động
    router.push("/locker/select");
  };

  // Xác nhận mã tủ nhập thủ công
  const handleConfirmManualCode = () => {
    if (!manualCode.trim()) {
      Alert.alert("Notice", "Please enter the locker code.");
      return;
    }
    setManualModalVisible(false);
    handleScanSuccess(manualCode.trim(), "QR_CODE");
  };

  // Chọn nhanh một trạm tủ gần đây và đi tiếp như khi quét mã
  const handleSelectRecentLocker = (code: string) => {
    setManualModalVisible(false);
    handleScanSuccess(code, "QR_CODE");
  };

  // Đóng màn hình quét và quay lại màn hình Đăng Nhập
  const handleClose = () => {
    router.back();
  };

  return (
    <View className="flex-1 bg-black">
      <CameraScannerOverlay
        onScanSuccess={handleScanSuccess}
        onClose={handleClose}
        onManualInputPress={() => setManualModalVisible(true)}
      />

      {/* Modal nhập mã trạm tủ thủ công */}
      <Modal
        visible={manualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManualModalVisible(false)}
      >
        <View className="flex-1 bg-black/80 justify-center items-center p-5">
          <View className="bg-surface rounded-xl p-5 w-full max-w-[380px] border border-outline">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[17px] font-hanken-bold text-on-surface">
                Enter Locker Code Manually
              </Text>
              <TouchableOpacity
                onPress={() => setManualModalVisible(false)}
                className="p-1"
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={COLORS.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>

            <Text className="text-[13px] font-hanken text-on-surface-variant leading-[18px] mb-4">
              Enter the code printed under the QR sticker on the locker (e.g. LK-S101-01)
            </Text>

            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="e.g. LK-S101-01..."
              placeholderTextColor={COLORS.onSurfaceSubtle}
              className="bg-slate-50 rounded-md px-4 py-3.5 text-[15px] font-geist-semibold text-on-surface border border-slate-200 mb-3.5"
              autoCapitalize="characters"
              autoFocus
              cursorColor={COLORS.primary}
            />

            {/* Các trạm tủ shipper đã dùng gần đây, ẩn khi chưa có trạm nào */}
            {recentLockers.length > 0 && (
              <View className="mb-5">
                <Text className="text-[11px] font-hanken text-on-surface-subtle mb-1.5">
                  Recent lockers:
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {recentLockers.map((item) => (
                    <TouchableOpacity
                      key={item.code}
                      onPress={() => handleSelectRecentLocker(item.code)}
                      className="bg-blue-50 px-2.5 py-1.5 rounded-md border border-blue-200 max-w-[48%]"
                    >
                      <Text className="text-[11px] font-geist-semibold text-primary">
                        {item.code}
                      </Text>
                      {item.name ? (
                        <Text
                          className="text-[10px] font-hanken text-on-surface-variant"
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View className="w-full">
              <GlowButton
                title="XÁC NHẬN MÃ TỦ"
                onPress={handleConfirmManualCode}
                variant="primary"
                size="md"
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
