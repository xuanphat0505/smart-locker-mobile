import { PackageStatus } from "@/constants/theme";

export type LockerSize = "S" | "M" | "L";
export type LockerState = "EMPTY" | "OCCUPIED" | "MAINTENANCE" | "SELECTED";

// Bước tương tác phần cứng khi tài xế gửi hàng, từ mở cửa đến khi cảm biến xác nhận có hàng
export type HardwareStep = 1 | 2 | 3 | 4;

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
  returnedAt?: string;
  expiredAt?: string;
  expiresInMinutes: number;
  carrier: string;
  shipperPhone?: string;
  shipperName?: string;
  apartment?: string;
  weight?: string;
  dimensions?: string;
  qrCodeToken?: string;
  note?: string;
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
  hardwareStep: HardwareStep;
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
