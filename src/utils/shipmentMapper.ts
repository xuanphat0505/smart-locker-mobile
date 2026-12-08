import { Box, PackageDetail, PackageItem } from "@/types";
import type {
  LockerItem,
  LockerSize,
  LockerState,
  ShipmentItem,
} from "@/types/shipment.interface";

const DEFAULT_EXPIRES_MINUTES = 2880;

const BOX_SIZE_TO_LOCKER_SIZE: Record<string, LockerSize> = {
  SMALL: "S",
  MEDIUM: "M",
  LARGE: "L",
};

const BOX_STATUS_TO_LOCKER_STATE: Record<string, LockerState> = {
  AVAILABLE: "EMPTY",
  OCCUPIED: "OCCUPIED",
  MAINTENANCE: "MAINTENANCE",
};

// Kích thước vật lý chuẩn của từng cỡ ngăn tủ thông minh theo tiêu chuẩn Citibox
const LOCKER_SIZE_SPECS: Record<LockerSize, { dimensions: string; weight: string }> = {
  S: { dimensions: "15 × 25 × 45 cm", weight: "Up to 3.0 kg" },
  M: { dimensions: "25 × 35 × 45 cm", weight: "Up to 7.0 kg" },
  L: { dimensions: "45 × 35 × 45 cm", weight: "Up to 15.0 kg" },
};

// Các trường mà cả PackageItem lẫn PackageDetail đều có, dùng chung để dựng ShipmentItem
type SharedPackageFields = Pick<
  PackageItem,
  | "_id"
  | "trackingNumber"
  | "boxNumber"
  | "boxSize"
  | "pinCode"
  | "qrCodeToken"
  | "status"
  | "carrierName"
  | "shipperName"
  | "shipperPhone"
  | "droppedOffAt"
  | "expiredAt"
  | "pickedUpAt"
  | "returnedAt"
  | "note"
>;

// Chuyển đổi Box từ API Backend sang LockerItem hiển thị trên giao diện 2D
export const mapBoxToLockerItem = (box: Box): LockerItem => ({
  id: box._id || `box-${box.boxNumber}`,
  code: String(box.boxNumber).padStart(2, "0"),
  size: BOX_SIZE_TO_LOCKER_SIZE[box.size] || "M",
  status: BOX_STATUS_TO_LOCKER_STATE[box.status] || "EMPTY",
  doorOpen: box.doorStatus === "OPEN",
  hasPackage: box.hasItem,
});

// Tính số phút còn lại đến hạn lưu kho, dùng mặc định 48 giờ khi chưa có hạn
const calcRemainingMinutes = (expiredAt?: string): number =>
  expiredAt
    ? Math.max(0, Math.round((new Date(expiredAt).getTime() - Date.now()) / 60000))
    : DEFAULT_EXPIRES_MINUTES;

// Dựng các trường ShipmentItem giống nhau giữa dữ liệu danh sách và dữ liệu chi tiết của kiện hàng
const buildSharedShipmentFields = (pkg: SharedPackageFields) => {
  const lockerSize = BOX_SIZE_TO_LOCKER_SIZE[pkg.boxSize] || "M";
  const specs = LOCKER_SIZE_SPECS[lockerSize];

  return {
    id: pkg._id,
    trackingCode: pkg.trackingNumber,
    title: `${pkg.carrierName} order`,
    senderName: pkg.shipperName || pkg.carrierName,
    boxNumber: pkg.boxNumber,
    lockerCode: String(pkg.boxNumber).padStart(2, "0"),
    lockerSize,
    otpCode: pkg.pinCode,
    qrCodeToken: pkg.qrCodeToken,
    status: pkg.status,
    droppedOffAt: pkg.droppedOffAt,
    pickedUpAt: pkg.pickedUpAt,
    returnedAt: pkg.returnedAt,
    expiredAt: pkg.expiredAt,
    expiresInMinutes: calcRemainingMinutes(pkg.expiredAt),
    carrier: pkg.carrierName,
    shipperPhone: pkg.shipperPhone,
    shipperName: pkg.shipperName,
    dimensions: specs.dimensions,
    weight: specs.weight,
    note: pkg.note?.trim() || undefined,
  };
};

// Chuyển đổi PackageDetail đầy đủ (API chi tiết) sang ShipmentItem hiển thị trên giao diện Cư Dân
export const mapPackageDetailToShipmentItem = (pkg: PackageDetail): ShipmentItem => ({
  ...buildSharedShipmentFields(pkg),
  receiverName: pkg.receiverName || "",
  receiverPhone: pkg.receiverPhone || "",
  buildingName: pkg.lockerId?.name || "Smart Locker Station",
  tower: pkg.lockerId?.locationDescription || pkg.buildingId?.address || "Main lobby",
  stationCode: pkg.lockerId?.code,
  createdAt: pkg.createdAt || pkg.droppedOffAt,
  apartment: pkg.apartment,
});

// Chuyển đổi PackageItem từ Backend sang ShipmentItem hiển thị trên giao diện Cư Dân
export const mapPackageToShipmentItem = (pkg: PackageItem): ShipmentItem => ({
  ...buildSharedShipmentFields(pkg),
  receiverName: "",
  receiverPhone: "",
  buildingName: pkg.lockerName || "Smart Locker Station",
  tower: pkg.locationDescription || "Main lobby",
  stationCode: pkg.lockerCode,
  createdAt: pkg.droppedOffAt,
});
