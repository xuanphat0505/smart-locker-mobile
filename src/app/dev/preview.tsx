// MÀN XEM TRƯỚC DÀNH CHO PHÁT TRIỂN: xóa cả thư mục app/dev để gỡ bỏ, không có file nào khác tham chiếu tới nó.
// Mở bằng deep link: mobile://dev/preview (hoặc exp://<IP>:8081/--/dev/preview trong Expo Go)
import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useLockerStore,
  SessionDropOffItem,
  ShipmentItem,
  LockerSize,
} from "@/store/useLockerStore";
import { ParcelReadyView } from "@/components/molecules/locker/pickup/ParcelReadyView";
import type { Locker } from "@/types";
import type { ApprovalStatus, UserProfile } from "@/types/auth.interface";
import {
  ApprovalHeader,
  LockerStatusTerminal,
  ApprovalStatusBanner,
  ApprovalInfoCard,
  ApprovalActions,
} from "@/components/molecules/auth";
import { CARRIER_REGISTRY } from "@/constants/carriers";
import { DropOffConfirmSheet } from "@/components/molecules/locker/dropoff";
import type { ActiveDeliveryDraft } from "@/types/shipment.interface";
import { AnimatedSplash } from "@/components/organisms/AnimatedSplash";

interface PreviewScenario {
  label: string;
  run: () => void;
}

// Tạo danh sách đơn mẫu cho phiên giao hàng, đơn mới nhất nằm đầu như trong store thật
const buildSessionItems = (count: number): SessionDropOffItem[] => {
  const sizes: LockerSize[] = ["S", "M", "L"];
  const now = Date.now();
  return Array.from({ length: count }, (_, index) => ({
    id: `preview-${index}`,
    trackingCode: `85550693${4000 + index}`,
    apartment: `Apt ${10 + index}${String.fromCharCode(65 + (index % 4))}`,
    lockerCode: String(count > 3 ? 7 + index * 3 : 4 + index),
    lockerSize: sizes[index % sizes.length],
    carrier: "J&T Express",
    timestamp: new Date(now - (count - index) * 4 * 60 * 1000).toISOString(),
  })).reverse();
};

// Tạo một bưu kiện mẫu đang chờ lấy có mã OTP để xem nút chia sẻ mã nhận hàng, hãng vận chuyển tùy chọn
const buildReadyShipment = (carrier = "J&T Express"): ShipmentItem => {
  const now = Date.now();
  return {
    id: "preview-ready-shipment",
    trackingCode: "855506934026",
    title: "Standard parcel",
    senderName: "Tran Van B",
    receiverName: "Resident",
    receiverPhone: "",
    buildingName: "Green Park, Tower A",
    tower: "Main lobby",
    stationCode: "LK-DEMO-01",
    lockerCode: "07",
    lockerSize: "M",
    otpCode: "482910",
    status: "WAITING_FOR_PICKUP",
    createdAt: new Date(now - 3 * 3600 * 1000).toISOString(),
    droppedOffAt: new Date(now - 3 * 3600 * 1000).toISOString(),
    expiredAt: new Date(now + 45 * 3600 * 1000).toISOString(),
    expiresInMinutes: 45 * 60,
    carrier,
    shipperPhone: "0397192664",
    shipperName: "Tran Van B",
    weight: "2.5 kg",
    dimensions: "30 x 25 x 20 cm",
  };
};

// Mở chi tiết kiện mẫu của một hãng, bấm vào khối 3D trong màn chi tiết để xem chữ tên hãng trên hộp
const openShipmentWithCarrier = (router: ReturnType<typeof useRouter>, carrier: string) => {
  useLockerStore.setState({ shipments: [buildReadyShipment(carrier)] });
  router.push({
    pathname: "/shipment/[id]",
    params: { id: "preview-ready-shipment" },
  });
};

// Tạo bản nháp gửi hàng mẫu đã điền đủ thông tin để xem hộp thoại xác nhận trước khi mở ngăn
const buildConfirmDraft = (note = ""): ActiveDeliveryDraft => ({
  lockerCode: "LK-DEMO-01",
  trackingId: "SPX-VN2605437189",
  receiverName: "Nguyen Van A",
  receiverPhone: "0901234567",
  apartment: "A-24",
  carrier: "Shopee Xpress",
  weight: "",
  dimensions: "",
  packageSize: "M",
  selectedLockerCode: "04",
  hardwareStep: 1,
  isDoorOpen: false,
  isPackageDetected: false,
  isReceiverVerified: true,
  note,
});

// Gán dữ liệu mẫu vào store, chỉ dùng setState có sẵn nên không thêm action nào vào store
const seedStore = (
  items: SessionDropOffItem[],
  courierName: string,
  lockerName: string,
  lockerStationCode = "LK-DEMO-01",
) => {
  useLockerStore.setState({
    sessionDropOffHistory: items,
    shipperName: courierName,
    shipperPhone: "0397192664",
    isShipperVerified: true,
    currentLocker: {
      name: lockerName,
      code: lockerStationCode,
    } as unknown as Locker,
  });
};

// Hồ sơ cư dân mẫu dùng cho màn xem trước giao diện duyệt hồ sơ
const PREVIEW_RESIDENT: UserProfile = {
  id: "preview-resident",
  name: "Nguyen Van A",
  email: "resident@example.com",
  phone: "0901234567",
  role: "RESIDENT",
  apartment: "A-24",
  tower: "Tower A",
  buildingName: "Green Park",
  rejectedReason: "Apartment number does not match the building records.",
  buildingHotline: "028 3822 6868",
};

interface ApprovalPreviewProps {
  status: ApprovalStatus;
  isApproved: boolean;
  onClose: () => void;
}

// Dựng lại màn duyệt hồ sơ với dữ liệu mẫu, các nút hành động chỉ giả lập hoặc quay lại danh sách
const ApprovalPreview: React.FC<ApprovalPreviewProps> = ({
  status,
  isApproved,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <ApprovalHeader buildingName={PREVIEW_RESIDENT.buildingName} onLogout={onClose} />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingVertical: 20,
        }}
      >
        <LockerStatusTerminal
          apartment={PREVIEW_RESIDENT.apartment}
          status={status}
          isApproved={isApproved}
          onAnimationFinish={() => {}}
        />
        <ApprovalStatusBanner
          status={status}
          apartment={PREVIEW_RESIDENT.apartment}
          rejectedReason={PREVIEW_RESIDENT.rejectedReason}
        />
        <ApprovalInfoCard user={PREVIEW_RESIDENT} />
        <ApprovalActions
          status={status}
          isChecking={false}
          onCheckStatus={() => {}}
          onCallHotline={() => {}}
          hotline={PREVIEW_RESIDENT.buildingHotline}
        />
      </ScrollView>
    </View>
  );
};

// Màn hình xem trước các giao diện cuối luồng giao hàng và nhận hàng với dữ liệu mẫu
export default function DevPreviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [readyViewBox, setReadyViewBox] = useState<string | null>(null);
  const [approvalPreview, setApprovalPreview] = useState<{
    status: ApprovalStatus;
    isApproved: boolean;
  } | null>(null);
  const [confirmDraft, setConfirmDraft] = useState<ActiveDeliveryDraft | null>(null);
  const [splashPreview, setSplashPreview] = useState(false);

  // Bản phát hành không có màn này, chuyển thẳng về trang chủ
  if (!__DEV__) {
    return <Redirect href="/(tabs)" />;
  }

  // Xem trước giao diện duyệt hồ sơ ngay trong màn này, nút đăng xuất sẽ quay lại danh sách
  if (approvalPreview) {
    return (
      <ApprovalPreview
        status={approvalPreview.status}
        isApproved={approvalPreview.isApproved}
        onClose={() => setApprovalPreview(null)}
      />
    );
  }

  // Xem trước màn hướng dẫn lấy hàng ngay trong màn này, bấm nút nào cũng quay lại danh sách
  if (readyViewBox) {
    return (
      <ParcelReadyView
        lockerCode={readyViewBox}
        onReceived={() => setReadyViewBox(null)}
        onNeedHelp={() => setReadyViewBox(null)}
      />
    );
  }

  const scenarios: PreviewScenario[] = [
    {
      label: "Launch: animated splash",
      run: () => setSplashPreview(true),
    },
    {
      label: "Approval: pending (red X loops)",
      run: () => setApprovalPreview({ status: "PENDING", isApproved: false }),
    },
    {
      label: "Approval: approved (green tick plays once)",
      run: () => setApprovalPreview({ status: "ACTIVE", isApproved: true }),
    },
    {
      label: "Approval: rejected",
      run: () => setApprovalPreview({ status: "REJECTED", isApproved: false }),
    },
    {
      label: "Approval: suspended",
      run: () => setApprovalPreview({ status: "SUSPENDED", isApproved: false }),
    },
    {
      label: "Pickup: parcel ready view, box 07",
      run: () => setReadyViewBox("07"),
    },
    {
      label: "Pickup: parcel ready view, unknown box",
      run: () => setReadyViewBox(" "),
    },
    {
      label: "Shipment detail: ready parcel with Share pickup code",
      run: () => {
        useLockerStore.setState({ shipments: [buildReadyShipment()] });
        router.push({
          pathname: "/shipment/[id]",
          params: { id: "preview-ready-shipment" },
        });
      },
    },
    ...[...CARRIER_REGISTRY.map((carrier) => carrier.name), "Viettel Post Express Hub"].map(
      (carrierName) => ({
        label: `3D box: carrier "${carrierName}"`,
        run: () => openShipmentWithCarrier(router, carrierName),
      }),
    ),
    {
      label: "Drop-off confirm: without note",
      run: () => setConfirmDraft(buildConfirmDraft()),
    },
    {
      label: "Drop-off confirm: with long note",
      run: () =>
        setConfirmDraft(
          buildConfirmDraft(
            "Fragile glassware inside, please keep upright. Call the resident if the box looks damaged.",
          ),
        ),
    },
    {
      label: "Success: courier, box 04",
      run: () => {
        seedStore(buildSessionItems(3), "Tran Van B", "Green Park, Tower A");
        router.push({
          pathname: "/locker/success",
          params: { mode: "SHIPPER", lockerCode: "04", trackingCode: "855506934026" },
        });
      },
    },
    {
      label: "Success: courier, box 12 and long station name",
      run: () => {
        seedStore(
          buildSessionItems(1),
          "Tran Van B",
          "Green Park Residence, Tower A, Main Lobby Locker Station",
        );
        router.push({
          pathname: "/locker/success",
          params: { mode: "SHIPPER", lockerCode: "12", trackingCode: "SPX-VN2605437189" },
        });
      },
    },
    {
      label: "Success: resident collected, box 07",
      run: () => {
        seedStore([], "", "Green Park, Tower A");
        router.push({
          pathname: "/locker/success",
          params: { mode: "RESIDENT", lockerCode: "07", trackingCode: "855506934026" },
        });
      },
    },
    {
      label: "Summary: empty session",
      run: () => {
        seedStore([], "Tran Van B", "Green Park, Tower A");
        router.push("/drop-off/summary");
      },
    },
    {
      label: "Summary: 1 parcel",
      run: () => {
        seedStore(buildSessionItems(1), "Tran Van B", "Green Park, Tower A");
        router.push("/drop-off/summary");
      },
    },
    {
      label: "Summary: long station name and station code",
      run: () => {
        seedStore(
          buildSessionItems(1),
          "Hoang Nhat Quan",
          "Trạm Tủ Sảnh Trệt Tecco Linh Đông",
          "LK-TECCO-01",
        );
        router.push("/drop-off/summary");
      },
    },
    {
      label: "Summary: 5 parcels, long courier name",
      run: () => {
        seedStore(
          buildSessionItems(5),
          "Nguyen Thi Phuong Thao Anh Minh",
          "Green Park, Tower A",
        );
        router.push("/drop-off/summary");
      },
    },
    {
      label: "Clear sample data",
      run: () => {
        useLockerStore.setState({
          sessionDropOffHistory: [],
          shipments: [],
          shipperName: "",
          shipperPhone: "",
          isShipperVerified: false,
          currentLocker: null,
        });
      },
    },
  ];

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 16 }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Text className="text-[22px] font-hanken-extrabold text-on-surface mb-1">
          Screen preview
        </Text>
        <Text className="text-[13px] font-hanken text-on-surface-variant mb-5">
          Development only. Each button loads sample data and opens a screen.
        </Text>

        {scenarios.map((scenario) => (
          <TouchableOpacity
            key={scenario.label}
            activeOpacity={0.7}
            onPress={scenario.run}
            className="bg-surface rounded-xl border border-outline px-4 py-3.5 mb-2.5"
          >
            <Text className="text-[14px] font-geist-semibold text-on-surface">
              {scenario.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Hộp thoại xác nhận gửi hàng mẫu, bấm nút nào cũng chỉ đóng hộp thoại mà không gọi API */}
      {confirmDraft && (
        <DropOffConfirmSheet
          visible
          draft={confirmDraft}
          onClose={() => setConfirmDraft(null)}
          onConfirm={() => setConfirmDraft(null)}
        />
      )}

      {/* Phát lại màn mở ứng dụng với phiên đã sẵn sàng, tự đóng khi hoạt ảnh kết thúc */}
      {splashPreview && (
        <AnimatedSplash isReady onFinish={() => setSplashPreview(false)} />
      )}
    </View>
  );
}
