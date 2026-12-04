import type { StateCreator } from "zustand";
import type {
  ActiveDeliveryDraft,
  HardwareStep,
  LockerItem,
  LockerSize,
  SessionDropOffItem,
  ShipmentItem,
} from "@/types/shipment.interface";
import type {
  DeliveredPackage,
  DropOffResponse,
  Locker,
  LockerHealth,
  PackageListCounts,
  ReceiverLookupResult,
  SendShipperOtpResponse,
  VerifyShipperOtpResponse,
} from "@/types";

// Trạng thái tải và lỗi dùng chung giữa các thao tác gọi API của store
export interface LockerStatusSlice {
  isLoading: boolean;
  error: string | null;
}

// Phiên xác thực của tài xế giao hàng
export interface ShipperSessionSlice {
  shipperPhone: string;
  shipperName: string;
  shipperSessionToken: string;
  isShipperVerified: boolean;
  setShipperSession: (phone: string, token: string, name?: string) => void;
  clearShipperSession: () => void;
  initShipperSession: () => Promise<void>;
  sendShipperOtp: (phone: string) => Promise<SendShipperOtpResponse>;
  verifyShipperOtp: (
    phone: string,
    otp: string,
    name: string,
  ) => Promise<VerifyShipperOtpResponse>;
  verifyFirebaseToken: (idToken: string, name: string) => Promise<VerifyShipperOtpResponse>;
}

// Bản nháp đơn đang gửi và các bước phần cứng trên giao diện
export interface DeliveryDraftSlice {
  activeDraft: ActiveDeliveryDraft;
  selectLocker: (code: string) => void;
  setPackageSize: (size: LockerSize) => void;
  setHardwareStep: (step: HardwareStep) => void;
  setHardwareStepBySensor: (
    step: HardwareStep,
    isDoorOpen?: boolean,
    isPackageDetected?: boolean,
  ) => void;
  updateDraft: (data: Partial<ActiveDeliveryDraft>) => void;
  simulateHardwareNextStep: () => void;
  resetActiveDraft: () => void;
  prepareNextDelivery: () => void;
}

// Luồng gửi hàng của tài xế: trạm tủ, sơ đồ ngăn, đối soát cư dân và lịch sử phiên giao
export interface DropOffSlice {
  lockers: LockerItem[];
  currentLocker: Locker | null;
  sessionDropOffHistory: SessionDropOffItem[];
  lastCreatedPackage: DeliveredPackage | null;
  depositToken: string | null;
  fetchLockerByCode: (code: string) => Promise<Locker | null>;
  fetchLockerBoxes: (code: string) => Promise<LockerItem[]>;
  lookupReceiverPhone: (
    phone: string,
    lockerCode?: string,
  ) => Promise<ReceiverLookupResult | null>;
  submitDropOff: () => Promise<DropOffResponse | null>;
  completeCurrentDelivery: (confirmedPackage?: DeliveredPackage) => ShipmentItem;
  resetDropOffSession: () => void;
}

// Danh sách bưu kiện của cư dân, chi tiết kiện và nhận hàng tại tủ
export interface ShipmentSlice {
  shipments: ShipmentItem[];
  shipmentCounts: PackageListCounts | null;
  shipmentsPage: number;
  hasMoreShipments: boolean;
  isLoadingMoreShipments: boolean;
  fetchMyPackages: () => Promise<ShipmentItem[]>;
  loadMoreMyPackages: () => Promise<void>;
  fetchPackageDetail: (id: string) => Promise<ShipmentItem | null>;
  verifyOtpAndUnlock: (
    otp: string,
    lockerCode?: string,
    qrProofToken?: string,
  ) => Promise<ShipmentItem | { requiresPayment: boolean; [key: string]: any } | null>;
  checkStationHealth: (code: string) => Promise<LockerHealth>;
}

export type LockerStoreState = LockerStatusSlice &
  ShipperSessionSlice &
  DeliveryDraftSlice &
  DropOffSlice &
  ShipmentSlice;

// Kiểu hàm khởi tạo một slice, được đọc và ghi toàn bộ state của store
export type LockerSliceCreator<Slice> = StateCreator<LockerStoreState, [], [], Slice>;
