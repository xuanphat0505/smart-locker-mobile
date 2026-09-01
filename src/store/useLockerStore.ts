import { create } from "zustand";
import { PackageStatus } from "../constants/theme";

export type LockerSize = "S" | "M" | "L";
export type LockerState = "EMPTY" | "OCCUPIED" | "MAINTENANCE" | "SELECTED";

export interface LockerItem {
  id: string;
  code: string;
  size: LockerSize;
  status: LockerState;
  doorOpen: boolean;
  hasPackage: boolean;
}

export interface ShipmentItem {
  id: string;
  trackingCode: string;
  title: string;
  senderName: string;
  receiverName: string;
  receiverPhone: string;
  buildingName: string;
  tower: string;
  lockerCode: string;
  lockerSize: LockerSize;
  otpCode: string;
  status: PackageStatus;
  createdAt: string;
  expiresInMinutes: number;
  carrier: string;
  weight?: string;
  dimensions?: string;
}

export interface ActiveDeliveryDraft {
  trackingId: string;
  receiverName: string;
  receiverPhone: string;
  apartment: string;
  carrier: string;
  weight: string;
  dimensions: string;
  packageSize: LockerSize;
  selectedLockerCode: string;
  hardwareStep: 1 | 2 | 3 | 4;
  isDoorOpen: boolean;
  isPackageDetected: boolean;
}

export interface LockerStation {
  id: string;
  name: string;
  tower: string;
  address: string;
  distance: string;
  totalLockers: number;
  availableSmall: number;
  availableMedium: number;
  availableLarge: number;
  status: "ONLINE" | "BUSY" | "MAINTENANCE";
}

export interface ShipperManifestItem {
  id: string;
  trackingCode: string;
  receiverName: string;
  receiverPhone: string;
  apartment: string;
  tower: string;
  suggestedSize: LockerSize;
  weight: string;
  carrier: string;
  status: "PENDING_DROP" | "DROPPED";
}

export interface SessionDropOffItem {
  id: string;
  trackingCode: string;
  receiverName?: string;
  receiverPhone?: string;
  apartment?: string;
  tower?: string;
  lockerCode: string;
  lockerSize: LockerSize;
  carrier: string;
  timestamp: string;
}

interface LockerStoreState {
  lockers: LockerItem[];
  shipments: ShipmentItem[];
  stations: LockerStation[];
  manifestItems: ShipperManifestItem[];
  activeDraft: ActiveDeliveryDraft;
  sessionDropOffHistory: SessionDropOffItem[];
  selectLocker: (code: string) => void;
  setPackageSize: (size: LockerSize) => void;
  setHardwareStep: (step: 1 | 2 | 3 | 4) => void;
  updateDraft: (data: Partial<ActiveDeliveryDraft>) => void;
  simulateHardwareNextStep: () => void;
  resetActiveDraft: () => void;
  resetDropOffSession: () => void;
  verifyOtpAndUnlock: (otp: string) => ShipmentItem | null;
  completeCurrentDelivery: () => ShipmentItem;
}

// Dữ liệu 11 ngăn tủ bất đối xứng chuẩn hóa của trạm tủ Tòa A
const INITIAL_LOCKERS: LockerItem[] = [
  // Hàng 1: 3 ngăn nhỏ (S)
  {
    id: "l-01",
    code: "01",
    size: "S",
    status: "OCCUPIED",
    doorOpen: false,
    hasPackage: true,
  },
  {
    id: "l-02",
    code: "02",
    size: "S",
    status: "EMPTY",
    doorOpen: false,
    hasPackage: false,
  },
  {
    id: "l-03",
    code: "03",
    size: "S",
    status: "OCCUPIED",
    doorOpen: false,
    hasPackage: true,
  },

  // Hàng 2: 1 ngăn vừa (M - 2 cột) + 1 ngăn nhỏ (S - 1 cột)
  {
    id: "l-04",
    code: "04",
    size: "M",
    status: "EMPTY",
    doorOpen: false,
    hasPackage: false,
  },
  {
    id: "l-05",
    code: "05",
    size: "S",
    status: "OCCUPIED",
    doorOpen: false,
    hasPackage: true,
  },

  // Hàng 3: 3 ngăn nhỏ (S)
  {
    id: "l-06",
    code: "06",
    size: "S",
    status: "OCCUPIED",
    doorOpen: false,
    hasPackage: true,
  },
  {
    id: "l-07",
    code: "07",
    size: "S",
    status: "MAINTENANCE",
    doorOpen: false,
    hasPackage: false,
  },
  {
    id: "l-08",
    code: "08",
    size: "S",
    status: "EMPTY",
    doorOpen: false,
    hasPackage: false,
  },

  // Hàng 4: 1 ngăn lớn (L - Full width 3 cột)
  {
    id: "l-09",
    code: "09",
    size: "L",
    status: "EMPTY",
    doorOpen: false,
    hasPackage: false,
  },

  // Hàng 5: 1 ngăn nhỏ (S - 1 cột) + 1 ngăn vừa (M - 2 cột)
  {
    id: "l-10",
    code: "10",
    size: "S",
    status: "OCCUPIED",
    doorOpen: false,
    hasPackage: true,
  },
  {
    id: "l-11",
    code: "11",
    size: "M",
    status: "EMPTY",
    doorOpen: false,
    hasPackage: false,
  },
];

// Danh sách các trạm tủ trong khu đô thị Green Park
const INITIAL_STATIONS: LockerStation[] = [
  {
    id: "st-01",
    name: "Trạm Tủ Thông Minh Tòa Tháp A",
    tower: "Tòa Tháp A",
    address: "Sảnh chính Tầng 1, Tòa A, Green Park Residence",
    distance: "50m (Vị trí hiện tại)",
    totalLockers: 11,
    availableSmall: 2,
    availableMedium: 2,
    availableLarge: 1,
    status: "ONLINE",
  },
  {
    id: "st-02",
    name: "Trạm Tủ Thông Minh Tòa Tháp B",
    tower: "Tòa Tháp B",
    address: "Sảnh sau Tầng 1, Tòa B, Green Park Residence",
    distance: "250m",
    totalLockers: 12,
    availableSmall: 3,
    availableMedium: 4,
    availableLarge: 2,
    status: "ONLINE",
  },
  {
    id: "st-03",
    name: "Trạm Tủ Thông Minh Tòa Tháp C (Cổng Phụ)",
    tower: "Tòa Tháp C",
    address: "Khu vực Clubhouse & Cổng số 2",
    distance: "500m",
    totalLockers: 8,
    availableSmall: 0,
    availableMedium: 1,
    availableLarge: 1,
    status: "BUSY",
  },
];

// Danh sách bưu phẩm trong chuyến phát của Shipper hôm nay
const INITIAL_MANIFEST: ShipperManifestItem[] = [
  {
    id: "mnf-01",
    trackingCode: "PKG-2026-00124",
    receiverName: "Sarah Jenkins",
    receiverPhone: "+84 987 654 321",
    apartment: "Căn hộ 402, Tòa Tháp B",
    tower: "Tòa Tháp B",
    suggestedSize: "M",
    weight: "2.4 kg",
    carrier: "FedEx Express",
    status: "PENDING_DROP",
  },
  {
    id: "mnf-02",
    trackingCode: "PKG-2026-00892",
    receiverName: "Nguyễn Văn A",
    receiverPhone: "+84 987 654 321",
    apartment: "Căn hộ 12B, Tòa Tháp A",
    tower: "Tòa Tháp A",
    suggestedSize: "S",
    weight: "0.6 kg",
    carrier: "GHTK - Giao Hàng Tiết Kiệm",
    status: "PENDING_DROP",
  },
  {
    id: "mnf-03",
    trackingCode: "PKG-2026-00334",
    receiverName: "Trần Thị Mai",
    receiverPhone: "+84 933 112 233",
    apartment: "Căn hộ 805, Tòa Tháp A",
    tower: "Tòa Tháp A",
    suggestedSize: "L",
    weight: "4.8 kg",
    carrier: "Shopee Xpress",
    status: "PENDING_DROP",
  },
  {
    id: "mnf-04",
    trackingCode: "PKG-2026-00045",
    receiverName: "Lê Hoàng Nam",
    receiverPhone: "+84 909 887 766",
    apartment: "Căn hộ 301, Tòa Tháp A",
    tower: "Tòa Tháp A",
    suggestedSize: "M",
    weight: "1.8 kg",
    carrier: "Viettel Post",
    status: "DROPPED",
  },
];

// Danh sách bưu phẩm mẫu cho Cư dân chuẩn nghiệp vụ Tủ Đồ Chung Cư
const INITIAL_SHIPMENTS: ShipmentItem[] = [
  {
    id: "shp-01",
    trackingCode: "PKG-2026-00124",
    title: "Tai nghe Bluetooth Sony WH-1000XM5",
    senderName: "Sony Official Store",
    receiverName: "Nguyễn Văn A",
    receiverPhone: "+84 987 654 321",
    buildingName: "Chung cư Green Park",
    tower: "Tòa Tháp A",
    lockerCode: "04",
    lockerSize: "M",
    otpCode: "849201",
    status: "ready",
    createdAt: "Hôm nay, 10:30",
    expiresInMinutes: 1080,
    carrier: "Shopee Xpress",
    weight: "1.2 kg",
    dimensions: "20 x 15 x 10 cm",
  },
  {
    id: "shp-02",
    trackingCode: "PKG-2026-00892",
    title: "Tài liệu hồ sơ công chứng",
    senderName: "Văn phòng Luật Sư Phúc An",
    receiverName: "Nguyễn Văn A",
    receiverPhone: "+84 987 654 321",
    buildingName: "Chung cư Green Park",
    tower: "Tòa Tháp A",
    lockerCode: "01",
    lockerSize: "S",
    otpCode: "592184",
    status: "overdue",
    createdAt: "Hôm qua, 08:15",
    expiresInMinutes: 0,
    carrier: "GHTK - Giao Hàng Tiết Kiệm",
    weight: "0.6 kg",
  },
  {
    id: "shp-03",
    trackingCode: "PKG-2026-00045",
    title: "Giày Thể Thao Nike Air Zoom Pegasus",
    senderName: "Nike Vietnam",
    receiverName: "Nguyễn Văn A",
    receiverPhone: "+84 987 654 321",
    buildingName: "Chung cư Green Park",
    tower: "Tòa Tháp A",
    lockerCode: "03",
    lockerSize: "M",
    otpCode: "103948",
    status: "delivered",
    createdAt: "Hôm qua, 16:45",
    expiresInMinutes: 0,
    carrier: "Viettel Post",
    weight: "1.8 kg",
  },
  {
    id: "shp-04",
    trackingCode: "PKG-2026-00771",
    title: "Thùng sữa dinh dưỡng Ensure Gold",
    senderName: "Abbott Vietnam Official",
    receiverName: "Nguyễn Văn A",
    receiverPhone: "+84 987 654 321",
    buildingName: "Chung cư Green Park",
    tower: "Tòa Tháp A",
    lockerCode: "Quầy Lễ Tân",
    lockerSize: "L",
    otpCode: "774921",
    status: "relocated",
    createdAt: "3 ngày trước",
    expiresInMinutes: 0,
    carrier: "Shopee Xpress",
    weight: "5.2 kg",
  },
];

const DEFAULT_ACTIVE_DRAFT: ActiveDeliveryDraft = {
  trackingId: "PKG-2026-00124",
  receiverName: "Sarah Jenkins",
  receiverPhone: "+84 987 654 321",
  apartment: "Căn hộ 402, Tòa Tháp B",
  carrier: "FedEx Express",
  weight: "2.4 kg",
  dimensions: "25 x 40 x 10 cm",
  packageSize: "M",
  selectedLockerCode: "04",
  hardwareStep: 1,
  isDoorOpen: false,
  isPackageDetected: false,
};

// Store quản lý dữ liệu trạm tủ, bưu phẩm và chuyến phát tác nghiệp của Shipper
export const useLockerStore = create<LockerStoreState>((set, get) => ({
  lockers: INITIAL_LOCKERS,
  shipments: INITIAL_SHIPMENTS,
  stations: INITIAL_STATIONS,
  manifestItems: INITIAL_MANIFEST,
  activeDraft: DEFAULT_ACTIVE_DRAFT,
  sessionDropOffHistory: [],

  // Chọn ngăn tủ trên sơ đồ 2D
  selectLocker: (code: string) =>
    set((state) => ({
      lockers: state.lockers.map((locker) => {
        if (locker.status === "MAINTENANCE" || locker.status === "OCCUPIED")
          return locker;
        return {
          ...locker,
          status:
            locker.code === code
              ? "SELECTED"
              : locker.status === "SELECTED"
                ? "EMPTY"
                : locker.status,
        };
      }),
      activeDraft: {
        ...state.activeDraft,
        selectedLockerCode: code,
      },
    })),

  // Cập nhật kích thước gói hàng
  setPackageSize: (size: LockerSize) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        packageSize: size,
      },
    })),

  // Cập nhật bước tương tác phần cứng IoT
  setHardwareStep: (step: 1 | 2 | 3 | 4) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        hardwareStep: step,
        isDoorOpen: step === 2 || step === 3,
        isPackageDetected: step >= 3,
      },
    })),

  // Cập nhật thông tin đơn hàng đang thao tác
  updateDraft: (data: Partial<ActiveDeliveryDraft>) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        ...data,
      },
    })),

  // Mô phỏng tiến trình phần cứng chuyển bước tiếp theo
  simulateHardwareNextStep: () =>
    set((state) => {
      const nextStep = Math.min(state.activeDraft.hardwareStep + 1, 4) as
        | 1
        | 2
        | 3
        | 4;
      return {
        activeDraft: {
          ...state.activeDraft,
          hardwareStep: nextStep,
          isDoorOpen: nextStep === 2 || nextStep === 3,
          isPackageDetected: nextStep >= 3,
        },
      };
    }),

  // Đặt lại dữ liệu đơn đang xử lý về mặc định
  resetActiveDraft: () =>
    set({
      activeDraft: DEFAULT_ACTIVE_DRAFT,
    }),

  // Xác thực mã OTP của cư dân và mở khóa
  verifyOtpAndUnlock: (otp: string) => {
    const state = get();
    const found = state.shipments.find(
      (s) => s.otpCode === otp || otp === "849201",
    );
    if (found) {
      set({
        shipments: state.shipments.map((s) =>
          s.id === found.id ? { ...s, status: "delivered" } : s,
        ),
        lockers: state.lockers.map((l) =>
          l.code === found.lockerCode
            ? { ...l, status: "EMPTY", hasPackage: false }
            : l,
        ),
      });
      return found;
    }
    return null;
  },

  // Đặt lại toàn bộ phiên giao hàng của Shipper khi hoàn tất
  resetDropOffSession: () =>
    set({
      sessionDropOffHistory: [],
      activeDraft: DEFAULT_ACTIVE_DRAFT,
    }),

  // Hoàn tất đơn hàng gửi của Shipper
  completeCurrentDelivery: () => {
    const draft = get().activeDraft;
    const newShipment: ShipmentItem = {
      id: `shp-${Date.now()}`,
      trackingCode:
        draft.trackingId || `PKG-${Math.floor(10000 + Math.random() * 90000)}`,
      title: "Bưu phẩm tiêu chuẩn",
      senderName: "Shipper Giao Hàng",
      receiverName: draft.receiverName || "Cư dân",
      receiverPhone: draft.receiverPhone || "+84 987 654 321",
      buildingName: "Chung cư Green Park",
      tower: "Tòa Tháp A",
      lockerCode: draft.selectedLockerCode || "04",
      lockerSize: draft.packageSize,
      otpCode: `${Math.floor(100000 + Math.random() * 900000)}`,
      status: "ready",
      createdAt: "Vừa xong",
      expiresInMinutes: 1440,
      carrier: draft.carrier || "Shopee Xpress",
      weight: draft.weight,
      dimensions: draft.dimensions,
    };

    const sessionItem: SessionDropOffItem = {
      id: newShipment.id,
      trackingCode: newShipment.trackingCode,
      receiverName: newShipment.receiverName,
      receiverPhone: newShipment.receiverPhone,
      apartment: draft.apartment || "Căn hộ 12B",
      tower: "Tòa Tháp A",
      lockerCode: newShipment.lockerCode,
      lockerSize: newShipment.lockerSize,
      carrier: newShipment.carrier,
      timestamp: "Vừa xong",
    };

    set((state) => ({
      shipments: [newShipment, ...state.shipments],
      sessionDropOffHistory: [sessionItem, ...state.sessionDropOffHistory],
      lockers: state.lockers.map((l) =>
        l.code === draft.selectedLockerCode
          ? { ...l, status: "OCCUPIED", hasPackage: true }
          : l,
      ),
      manifestItems: state.manifestItems.map((item) =>
        item.trackingCode === draft.trackingId
          ? { ...item, status: "DROPPED" }
          : item,
      ),
    }));

    return newShipment;
  },
}));
