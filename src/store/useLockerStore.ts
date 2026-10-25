import { create } from "zustand";
import { PackageStatus } from "../constants/theme";
import { lockerApi, packageApi } from "@/apis";
import * as SecureStore from "expo-secure-store";
import { isSameShipmentList } from "@/utils/shipment-compare";
import {
  Locker,
  Box,
  ReceiverLookupResult,
  PackageItem,
  PackageDetail,
  DropOffResponse,
} from "@/types";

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
  stationCode?: string;
  boxNumber?: number;
  lockerCode: string;
  lockerSize: LockerSize;
  otpCode: string;
  status: PackageStatus;
  createdAt: string;
  droppedOffAt?: string;
  pickedUpAt?: string;
  expiredAt?: string;
  expiresInMinutes: number;
  carrier: string;
  shipperPhone?: string;
  shipperName?: string;
  apartment?: string;
  weight?: string;
  dimensions?: string;
  qrCodeToken?: string;
}

export interface ActiveDeliveryDraft {
  lockerCode: string;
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
  isReceiverVerified?: boolean;
  note?: string;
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

// Chuyển đổi Box từ API Backend sang LockerItem hiển thị trên giao diện 2D
export const mapBoxToLockerItem = (box: Box): LockerItem => {
  const sizeMap: Record<string, LockerSize> = {
    SMALL: "S",
    MEDIUM: "M",
    LARGE: "L",
  };
  const statusMap: Record<string, LockerState> = {
    AVAILABLE: "EMPTY",
    OCCUPIED: "OCCUPIED",
    MAINTENANCE: "MAINTENANCE",
  };
  return {
    id: box._id || `box-${box.boxNumber}`,
    code: String(box.boxNumber).padStart(2, "0"),
    size: sizeMap[box.size] || "M",
    status: statusMap[box.status] || "EMPTY",
    doorOpen: box.doorStatus === "OPEN",
    hasPackage: box.hasItem,
  };
};

// Kích thước vật lý chuẩn của từng cỡ ngăn tủ thông minh theo tiêu chuẩn Citibox
const LOCKER_SIZE_SPECS: Record<LockerSize, { dimensions: string; weight: string }> = {
  S: { dimensions: "15 × 25 × 45 cm", weight: "Up to 3.0 kg" },
  M: { dimensions: "25 × 35 × 45 cm", weight: "Up to 7.0 kg" },
  L: { dimensions: "45 × 35 × 45 cm", weight: "Up to 15.0 kg" },
};

// Chuyển đổi PackageDetail đầy đủ (API chi tiết) sang ShipmentItem hiển thị trên giao diện Cư Dân
export const mapPackageDetailToShipmentItem = (pkg: PackageDetail): ShipmentItem => {
  const sizeMap: Record<string, LockerSize> = {
    SMALL: "S",
    MEDIUM: "M",
    LARGE: "L",
  };

  const lockerSize = sizeMap[pkg.boxSize] || "M";
  const specs = LOCKER_SIZE_SPECS[lockerSize];

  const remainingMinutes = pkg.expiredAt
    ? Math.max(0, Math.round((new Date(pkg.expiredAt).getTime() - Date.now()) / 60000))
    : 2880;

  return {
    id: pkg._id,
    trackingCode: pkg.trackingNumber,
    title: `${pkg.carrierName} order`,
    senderName: pkg.shipperName || pkg.carrierName,
    receiverName: pkg.receiverName || "",
    receiverPhone: pkg.receiverPhone || "",
    buildingName: pkg.lockerId?.name || "Smart Locker Station",
    tower: pkg.lockerId?.locationDescription || pkg.buildingId?.address || "Main lobby",
    stationCode: pkg.lockerId?.code || "LK-S101-01",
    boxNumber: pkg.boxNumber,
    lockerCode: String(pkg.boxNumber).padStart(2, "0"),
    lockerSize,
    otpCode: pkg.pinCode,
    qrCodeToken: pkg.qrCodeToken,
    status: pkg.status,
    createdAt: pkg.createdAt || pkg.droppedOffAt,
    droppedOffAt: pkg.droppedOffAt,
    pickedUpAt: pkg.pickedUpAt,
    expiredAt: pkg.expiredAt,
    expiresInMinutes: remainingMinutes,
    carrier: pkg.carrierName,
    shipperPhone: pkg.shipperPhone,
    shipperName: pkg.shipperName,
    apartment: pkg.apartment,
    dimensions: specs.dimensions,
    weight: specs.weight,
  };
};

// Chuyển đổi PackageItem từ Backend sang ShipmentItem hiển thị trên giao diện Cư Dân
export const mapPackageToShipmentItem = (pkg: PackageItem): ShipmentItem => {
  const sizeMap: Record<string, LockerSize> = {
    SMALL: "S",
    MEDIUM: "M",
    LARGE: "L",
  };

  const remainingMinutes = pkg.expiredAt
    ? Math.max(
      0,
      Math.round((new Date(pkg.expiredAt).getTime() - Date.now()) / 60000),
    )
    : 2880;

  const lockerSize = sizeMap[pkg.boxSize] || "M";
  const specs = LOCKER_SIZE_SPECS[lockerSize];

  return {
    id: pkg._id,
    trackingCode: pkg.trackingNumber,
    title: `${pkg.carrierName} order`,
    senderName: pkg.shipperName || pkg.carrierName,
    receiverName: "",
    receiverPhone: "",
    buildingName: pkg.lockerName || "Smart Locker Station",
    tower: pkg.locationDescription || "Main lobby",
    stationCode: pkg.lockerCode || "LK-S101-01",
    boxNumber: pkg.boxNumber,
    lockerCode: String(pkg.boxNumber).padStart(2, "0"),
    lockerSize,
    otpCode: pkg.pinCode,
    qrCodeToken: pkg.qrCodeToken,
    status: pkg.status,
    createdAt: pkg.droppedOffAt,
    droppedOffAt: pkg.droppedOffAt,
    pickedUpAt: pkg.pickedUpAt,
    expiredAt: pkg.expiredAt,
    expiresInMinutes: remainingMinutes,
    carrier: pkg.carrierName,
    shipperPhone: pkg.shipperPhone,
    shipperName: pkg.shipperName,
    dimensions: specs.dimensions,
    weight: specs.weight,
  };
};

interface LockerStoreState {
  lockers: LockerItem[];
  shipments: ShipmentItem[];
  stations: LockerStation[];
  manifestItems: ShipperManifestItem[];
  activeDraft: ActiveDeliveryDraft;
  sessionDropOffHistory: SessionDropOffItem[];
  currentLocker: Locker | null;
  isLoading: boolean;
  error: string | null;

  // Actions quản lý dữ liệu tĩnh & UI
  selectLocker: (code: string) => void;
  setPackageSize: (size: LockerSize) => void;
  lastCreatedPackage: any | null;
  depositToken: string | null;
  setHardwareStep: (step: 1 | 2 | 3 | 4) => void;
  setHardwareStepBySensor: (
    step: 1 | 2 | 3 | 4,
    isDoorOpen?: boolean,
    isPackageDetected?: boolean,
  ) => void;
  updateDraft: (data: Partial<ActiveDeliveryDraft>) => void;
  simulateHardwareNextStep: () => void;
  resetActiveDraft: () => void;
  prepareNextDelivery: () => void;
  resetDropOffSession: () => void;
  completeCurrentDelivery: (confirmedPackage?: any) => ShipmentItem;

  // Actions bất đồng bộ gọi API thực tế Backend NestJS
  fetchLockerByCode: (code: string) => Promise<Locker | null>;
  fetchLockerBoxes: (code: string) => Promise<LockerItem[]>;
  lookupReceiverPhone: (
    phone: string,
    lockerCode?: string,
  ) => Promise<ReceiverLookupResult | null>;
  submitDropOff: () => Promise<DropOffResponse | null>;
  fetchMyPackages: () => Promise<ShipmentItem[]>;
  fetchPackageDetail: (id: string) => Promise<ShipmentItem | null>;
  verifyOtpAndUnlock: (
    otp: string,
    lockerCode?: string,
    qrProofToken?: string,
  ) => Promise<ShipmentItem | { requiresPayment: boolean;[key: string]: any } | null>;
  checkStationHealth: (code: string) => Promise<{
    code?: string;
    name?: string;
    status: 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';
    isOnline: boolean;
    lastHeartbeatAt?: string | null;
    latencySeconds?: number | null;
    error?: string;
  }>;

  // Trạng thái và thao tác xác thực số điện thoại tài xế giao hàng
  shipperPhone: string;
  shipperName: string;
  shipperSessionToken: string;
  isShipperVerified: boolean;
  setShipperSession: (phone: string, token: string, name?: string) => void;
  clearShipperSession: () => void;
  initShipperSession: () => Promise<void>;
  sendShipperOtp: (
    phone: string,
  ) => Promise<{ success: boolean; message: string; devOtp?: string }>;
  verifyShipperOtp: (
    phone: string,
    otp: string,
    name: string,
  ) => Promise<{
    success: boolean;
    sessionToken: string;
    phone: string;
    name: string;
  }>;
  verifyFirebaseToken: (
    idToken: string,
    name: string,
  ) => Promise<{
    success: boolean;
    sessionToken: string;
    phone: string;
    name: string;
  }>;
}

// Cấu hình bản nháp bưu phẩm mặc định
export const DEFAULT_ACTIVE_DRAFT: ActiveDeliveryDraft = {
  lockerCode: "",
  trackingId: "",
  receiverName: "",
  receiverPhone: "",
  apartment: "",
  carrier: "",
  weight: "",
  dimensions: "",
  packageSize: "M",
  selectedLockerCode: "",
  hardwareStep: 1,
  isDoorOpen: false,
  isPackageDetected: false,
  isReceiverVerified: false,
  note: "",
};

export const useLockerStore = create<LockerStoreState>((set, get) => ({
  lockers: [],
  shipments: [],
  stations: [],
  manifestItems: [],
  activeDraft: DEFAULT_ACTIVE_DRAFT,
  sessionDropOffHistory: [],
  currentLocker: null,
  lastCreatedPackage: null,
  depositToken: null,
  isLoading: false,
  error: null,

  // Thông tin phiên xác thực của tài xế
  shipperPhone: "",
  shipperName: "",
  shipperSessionToken: "",
  isShipperVerified: false,

  // Chọn một ngăn tủ con trên giao diện 2D
  selectLocker: (code: string) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        selectedLockerCode: code,
      },
    })),

  // Cập nhật kích thước mong muốn của kiện hàng
  setPackageSize: (size: LockerSize) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        packageSize: size,
      },
    })),

  // Đặt bước phần cứng Solenoid
  setHardwareStep: (step: 1 | 2 | 3 | 4) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        hardwareStep: step,
        isDoorOpen: step === 2 || step === 3,
        isPackageDetected: step >= 3,
      },
    })),

  // Cập nhật từng trường trong bản nháp bưu kiện
  updateDraft: (data: Partial<ActiveDeliveryDraft>) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        ...data,
      },
    })),

  // Cập nhật bước tương tác phần cứng tự động theo cảm biến Socket
  setHardwareStepBySensor: (step, isDoorOpen, isPackageDetected) =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        hardwareStep: step,
        isDoorOpen:
          typeof isDoorOpen === "boolean"
            ? isDoorOpen
            : step === 2 || step === 3,
        isPackageDetected:
          typeof isPackageDetected === "boolean"
            ? isPackageDetected
            : step >= 3,
      },
    })),

  // Mô phỏng tiến trình phần cứng chuyển bước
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
          isDoorOpen: nextStep === 3,
          isPackageDetected: nextStep >= 4,
        },
      };
    }),

  // Đặt lại bản nháp bưu kiện
  resetActiveDraft: () =>
    set({
      activeDraft: DEFAULT_ACTIVE_DRAFT,
    }),

  // Chuẩn bị đơn gửi hàng tiếp theo trong cùng phiên làm việc (giữ nguyên trạm tủ, hãng vận chuyển)
  prepareNextDelivery: () =>
    set((state) => ({
      activeDraft: {
        ...state.activeDraft,
        trackingId: "",
        receiverName: "",
        receiverPhone: "",
        apartment: "",
        selectedLockerCode: "",
        hardwareStep: 1,
        isDoorOpen: false,
        isPackageDetected: false,
        isReceiverVerified: false,
        note: "",
      },
    })),

  // Đặt lại phiên giao hàng
  resetDropOffSession: () =>
    set({
      sessionDropOffHistory: [],
      activeDraft: DEFAULT_ACTIVE_DRAFT,
    }),

  // Hoàn tất đơn gửi hàng nội bộ trong phiên, ưu tiên dữ liệu bưu phẩm đã được server xác nhận bằng cảm biến
  completeCurrentDelivery: (confirmedPackage) => {
    const draft = get().activeDraft;
    const realPkg = confirmedPackage || get().lastCreatedPackage;

    const droppedOffAt = realPkg?.droppedOffAt || new Date().toISOString();
    const expiredAt: string | undefined = realPkg?.expiredAt;
    const expiresInMinutes = expiredAt
      ? Math.max(
          0,
          Math.round((new Date(expiredAt).getTime() - Date.now()) / 60000),
        )
      : 0;

    const newShipment: ShipmentItem = {
      id: realPkg?._id || `shp-${Date.now()}`,
      trackingCode: realPkg?.trackingNumber || draft.trackingId || "",
      title: "Standard parcel",
      senderName:
        realPkg?.shipperName || get().shipperName || get().shipperPhone || "",
      receiverName: realPkg?.receiverName || draft.receiverName || "",
      receiverPhone: realPkg?.receiverPhone || draft.receiverPhone || "",
      buildingName: get().currentLocker?.name || "",
      tower: get().currentLocker?.locationDescription || "",
      stationCode: get().currentLocker?.code,
      boxNumber: realPkg?.boxNumber,
      lockerCode: String(realPkg?.boxNumber ?? draft.selectedLockerCode ?? ""),
      lockerSize: draft.packageSize,
      otpCode: realPkg?.pinCode || "",
      status: "WAITING_FOR_PICKUP",
      createdAt: droppedOffAt,
      droppedOffAt,
      expiredAt,
      expiresInMinutes,
      carrier: draft.carrier,
      shipperPhone: get().shipperPhone || undefined,
      shipperName: realPkg?.shipperName || get().shipperName || undefined,
      apartment: realPkg?.apartment || draft.apartment || undefined,
      weight: draft.weight,
      dimensions: draft.dimensions,
    };

    const sessionItem: SessionDropOffItem = {
      id: newShipment.id,
      trackingCode: newShipment.trackingCode,
      receiverName: newShipment.receiverName,
      receiverPhone: newShipment.receiverPhone,
      apartment: newShipment.apartment || "",
      tower: newShipment.tower,
      lockerCode: newShipment.lockerCode,
      lockerSize: newShipment.lockerSize,
      carrier: newShipment.carrier,
      timestamp: droppedOffAt,
    };

    set((state) => ({
      shipments: [newShipment, ...state.shipments],
      sessionDropOffHistory: [sessionItem, ...state.sessionDropOffHistory],
      lockers: state.lockers.map((l) =>
        l.code === draft.selectedLockerCode
          ? { ...l, status: "OCCUPIED", hasPackage: true }
          : l,
      ),
    }));

    return newShipment;
  },

  // Gọi API lấy thông tin trạm tủ theo mã định danh
  fetchLockerByCode: async (code: string) => {
    set({ isLoading: true, error: null });
    try {
      const cleanCode = code.includes(":")
        ? code.split(":")[0].trim().toUpperCase()
        : code.trim().toUpperCase();
      const locker = await lockerApi.getLockerByCode(cleanCode);
      set({
        currentLocker: locker,
        isLoading: false,
        activeDraft: {
          ...get().activeDraft,
          lockerCode: locker.code,
        },
      });
      return locker;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "Locker station not found";
      set({ error: errorMessage, isLoading: false });
      return null;
    }
  },

  // Gọi API lấy sơ đồ danh sách các ngăn tủ con thời gian thực
  fetchLockerBoxes: async (code: string) => {
    set({ isLoading: true, error: null });
    try {
      const cleanCode = code.includes(":")
        ? code.split(":")[0].trim().toUpperCase()
        : code.trim().toUpperCase();
      const boxes = await lockerApi.getLockerBoxes(cleanCode);
      const boxesList = Array.isArray(boxes)
        ? boxes
        : (boxes as any)?.boxes || [];
      const mapped = boxesList.map(mapBoxToLockerItem);
      set({ lockers: mapped, isLoading: false });
      return mapped;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "Unable to load compartment layout";
      set({ error: errorMessage, isLoading: false });
      return [];
    }
  },

  // Gọi API đối soát số điện thoại cư dân trước khi bỏ hàng
  lookupReceiverPhone: async (phone: string, lockerCode?: string) => {
    const targetCode = lockerCode || get().activeDraft.lockerCode;
    try {
      const result = await lockerApi.lookupReceiver(phone, targetCode);
      if (result?.found) {
        set((state) => ({
          activeDraft: {
            ...state.activeDraft,
            receiverName: result.receiverName,
            apartment: result.apartment,
            isReceiverVerified: true,
          },
        }));
        return result;
      }
      return null;
    } catch {
      set((state) => ({
        activeDraft: {
          ...state.activeDraft,
          isReceiverVerified: false,
        },
      }));
      return null;
    }
  },

  // Gọi API gửi kiện hàng vào ngăn tủ (POST /packages/drop-off)
  submitDropOff: async () => {
    const draft = get().activeDraft;
    set({ isLoading: true, error: null });
    try {
      const boxNumber = parseInt(draft.selectedLockerCode, 10);
      const { shipperPhone, shipperName, shipperSessionToken } = get();

      // Mọi thông tin gửi lên đều phải có thật từ tài xế và đơn hàng, không tự điền giá trị thay thế
      if (!draft.lockerCode) throw new Error("Locker station is not selected");
      if (Number.isNaN(boxNumber)) throw new Error("Locker box is not selected");
      if (!shipperPhone) throw new Error("Courier phone number is not verified");
      if (!draft.carrier) throw new Error("Please choose the carrier of this parcel");
      if (!draft.trackingId.trim()) throw new Error("Tracking number is missing");

      const sizeMap: Record<LockerSize, "SMALL" | "MEDIUM" | "LARGE"> = {
        S: "SMALL",
        M: "MEDIUM",
        L: "LARGE",
      };

      const response = await packageApi.dropOffPackage({
        lockerCode: draft.lockerCode,
        receiverPhone: draft.receiverPhone,
        shipperPhone,
        shipperName: shipperName || undefined,
        carrierName: draft.carrier,
        boxNumber,
        boxSize: sizeMap[draft.packageSize],
        trackingNumber: draft.trackingId.trim(),
        sessionToken: shipperSessionToken || undefined,
        note: draft.note,
      });

      // Chỉ giữ chỗ và mở cửa; ngăn chỉ được coi là có hàng sau khi server xác nhận bằng cảm biến
      set((state) => ({
        isLoading: false,
        lastCreatedPackage: response?.package || null,
        depositToken: response?.depositToken || null,
        activeDraft: {
          ...state.activeDraft,
          hardwareStep: 2,
          isDoorOpen: false,
          isPackageDetected: false,
        },
      }));

      return response;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to start parcel deposit";
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },

  // Gọi API lấy danh sách các kiện hàng của cư dân đang đăng nhập
  fetchMyPackages: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await packageApi.getMyPackages();
      const mapped = items.map(mapPackageToShipmentItem);
      // Dữ liệu không đổi thì giữ nguyên mảng cũ để các màn hình danh sách không phải dựng lại
      const isUnchanged = isSameShipmentList(get().shipments, mapped);
      set(
        isUnchanged
          ? { isLoading: false }
          : { shipments: mapped, isLoading: false },
      );
      return mapped;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "Unable to load parcel list";
      set({ error: errorMessage, isLoading: false });
      return [];
    }
  },

  // Gọi API lấy chi tiết một bưu kiện cụ thể và đồng bộ vào cache store
  fetchPackageDetail: async (id: string) => {
    try {
      const detail = await packageApi.getPackageById(id);
      const mapped = mapPackageDetailToShipmentItem(detail);
      set((state) => ({
        shipments: state.shipments.some((s) => s.id === id)
          ? state.shipments.map((s) => (s.id === id ? mapped : s))
          : [mapped, ...state.shipments],
      }));
      return mapped;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "Unable to load parcel details";
      set({ error: errorMessage });
      return null;
    }
  },

  // Kiểm tra tình trạng kết nối phần cứng thời gian thực của trạm tủ
  checkStationHealth: async (code: string) => {
    try {
      const health = await lockerApi.getLockerHealth(code);
      return health;
    } catch (err: any) {
      return {
        code,
        name: code,
        status: 'OFFLINE' as const,
        isOnline: false,
        error:
          err?.response?.data?.message ||
          'Unable to check locker status',
      };
    }
  },

  // Xác thực mã OTP nhận hàng tại trạm tủ
  verifyOtpAndUnlock: async (
    otp: string,
    lockerCode?: string,
    qrProofToken?: string,
  ) => {
    const targetCode = lockerCode || get().activeDraft.lockerCode || "LK-S101-01";
    try {
      const res = await packageApi.pickupWithOtp({
        lockerCode: targetCode,
        pinCode: otp,
        qrProofToken,
      });
      if (res?.requiresPayment) {
        return {
          requiresPayment: true,
          packageId: res.packageId,
          boxNumber: res.boxNumber,
          feeAmount: res.feeAmount,
          orderCode: res.orderCode,
          paymentUrl: res.paymentUrl,
          qrPayload: res.qrPayload,
          qrCodeUrl: res.qrCodeUrl,
          recipientAccount: res.recipientAccount,
          message: res.message,
          expiresAt: res.expiresAt,
        };
      }

      if (res?.package) {
        // Cập nhật danh sách kiện hàng cục bộ
        set((state) => ({
          shipments: state.shipments.map((s) =>
            s.id === res.package!._id
              ? {
                ...s,
                status: (res.package!.status || "PICKED_UP") as PackageStatus,
                pickedUpAt: res.package!.pickedUpAt || new Date().toISOString(),
              }
              : s,
          ),
          lockers: state.lockers.map((l) =>
            parseInt(l.code, 10) === res.boxNumber
              ? { ...l, status: "EMPTY", hasPackage: false }
              : l,
          ),
        }));

        return (
          get().shipments.find((s) => s.id === res.package!._id) || {
            id: res.package!._id,
            trackingCode: res.package!.trackingNumber,
            title: "Parcel picked up",
            senderName: "Smart Locker",
            receiverName: "Resident",
            receiverPhone: "",
            buildingName: "Smart Locker Station",
            tower: "Main lobby",
            lockerCode: String(res.boxNumber).padStart(2, "0"),
            lockerSize: "M",
            otpCode: otp,
            status: "PICKED_UP",
            createdAt: new Date().toISOString(),
            pickedUpAt: res.package!.pickedUpAt || new Date().toISOString(),
            expiresInMinutes: 0,
            carrier: "Carrier",
          }
        );
      }
    } catch (err: any) {
      // Fallback kiểm tra trong state cục bộ nếu ngoại tuyến
      const found = get().shipments.find((s) => s.otpCode === otp);
      if (found) {
        set((state) => ({
          shipments: state.shipments.map((s) =>
            s.id === found.id
              ? {
                ...s,
                status: "PICKED_UP",
                pickedUpAt: new Date().toISOString(),
              }
              : s,
          ),
        }));
        return found;
      }
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Incorrect OTP or the parcel has already been collected";
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
    return null;
  },

  // Cập nhật và lưu trữ phiên xác thực của tài xế vào bộ nhớ an toàn
  setShipperSession: (phone: string, token: string, name = "") => {
    set({
      shipperPhone: phone,
      shipperName: name,
      shipperSessionToken: token,
      isShipperVerified: true,
    });
    SecureStore.setItemAsync("SHIPPER_PHONE", phone).catch(() => { });
    SecureStore.setItemAsync("SHIPPER_NAME", name).catch(() => { });
    SecureStore.setItemAsync("SHIPPER_TOKEN", token).catch(() => { });
  },

  // Đăng xuất hoặc kết thúc phiên làm việc của tài xế
  clearShipperSession: () => {
    set({
      shipperPhone: "",
      shipperName: "",
      shipperSessionToken: "",
      isShipperVerified: false,
    });
    SecureStore.deleteItemAsync("SHIPPER_PHONE").catch(() => { });
    SecureStore.deleteItemAsync("SHIPPER_NAME").catch(() => { });
    SecureStore.deleteItemAsync("SHIPPER_TOKEN").catch(() => { });
  },

  // Khôi phục phiên giao hàng tin cậy của tài xế từ bộ nhớ thiết bị
  initShipperSession: async () => {
    try {
      const phone = await SecureStore.getItemAsync("SHIPPER_PHONE");
      const token = await SecureStore.getItemAsync("SHIPPER_TOKEN");
      const name = await SecureStore.getItemAsync("SHIPPER_NAME");
      if (phone && token) {
        set({
          shipperPhone: phone,
          shipperName: name || "",
          shipperSessionToken: token,
          isShipperVerified: true,
        });
      }
    } catch { }
  },

  // Gửi mã OTP xác thực SĐT tài xế
  sendShipperOtp: async (phone: string) => {
    return packageApi.sendShipperOtp(phone);
  },

  // Xác thực mã OTP và lưu phiên giao hàng
  verifyShipperOtp: async (phone: string, otp: string, name: string) => {
    const res = await packageApi.verifyShipperOtp(phone, otp, name);
    if (res?.sessionToken) {
      get().setShipperSession(res.phone || phone, res.sessionToken, res.name);
    }
    return res;
  },

  // Xác thực Firebase ID Token và lưu phiên giao hàng
  verifyFirebaseToken: async (idToken: string, name: string) => {
    const res = await packageApi.verifyFirebaseToken(idToken, name);
    if (res?.sessionToken) {
      get().setShipperSession(res.phone, res.sessionToken, res.name);
    }
    return res;
  },
}));
