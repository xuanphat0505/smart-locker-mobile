import { lockerApi, packageApi } from "@/apis";
import { getErrorMessage, getErrorStatus } from "@/apis/client";
import { mapBoxToLockerItem } from "@/utils/shipmentMapper";
import { normalizeLockerCode } from "@/utils/normalize";
import type {
  LockerSize,
  SessionDropOffItem,
  ShipmentItem,
} from "@/types/shipment.interface";
import { DEFAULT_ACTIVE_DRAFT } from "./deliveryDraftSlice";
import type { DeliveredPackage } from "@/types";
import type { DropOffSlice, LockerSliceCreator, LockerStoreState } from "./lockerStore.types";

// Ánh xạ kích thước kiện trên giao diện sang giá trị máy chủ nhận
const BOX_SIZE_MAP: Record<LockerSize, "SMALL" | "MEDIUM" | "LARGE"> = {
  S: "SMALL",
  M: "MEDIUM",
  L: "LARGE",
};

// Kiểm tra bản nháp và phiên tài xế đã đủ thông tin thật để gửi hàng, ném lỗi mô tả trường còn thiếu
const assertDropOffReady = (state: LockerStoreState, boxNumber: number): void => {
  const { activeDraft: draft, shipperPhone } = state;
  if (!draft.lockerCode) throw new Error("Locker station is not selected");
  if (Number.isNaN(boxNumber)) throw new Error("Locker box is not selected");
  if (!shipperPhone) throw new Error("Courier phone number is not verified");
  if (!draft.carrier) throw new Error("Please choose the carrier of this parcel");
  if (!draft.trackingId.trim()) throw new Error("Tracking number is missing");
};

// Dựng bưu kiện vừa gửi từ dữ liệu máy chủ xác nhận, thiếu trường nào thì lấy từ bản nháp và phiên tài xế
const buildDeliveredShipment = (
  state: LockerStoreState,
  realPkg: DeliveredPackage | null | undefined,
): ShipmentItem => {
  const { activeDraft: draft, currentLocker, shipperName, shipperPhone } = state;
  const droppedOffAt = realPkg?.droppedOffAt || new Date().toISOString();
  const expiredAt: string | undefined = realPkg?.expiredAt;
  const expiresInMinutes = expiredAt
    ? Math.max(0, Math.round((new Date(expiredAt).getTime() - Date.now()) / 60000))
    : 0;

  return {
    id: realPkg?._id || `shp-${Date.now()}`,
    trackingCode: realPkg?.trackingNumber || draft.trackingId || "",
    title: "Standard parcel",
    senderName: realPkg?.shipperName || shipperName || shipperPhone || "",
    receiverName: realPkg?.receiverName || draft.receiverName || "",
    receiverPhone: realPkg?.receiverPhone || draft.receiverPhone || "",
    buildingName: currentLocker?.name || "",
    tower: currentLocker?.locationDescription || "",
    stationCode: currentLocker?.code,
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
    shipperPhone: shipperPhone || undefined,
    shipperName: realPkg?.shipperName || shipperName || undefined,
    apartment: realPkg?.apartment || draft.apartment || undefined,
    weight: draft.weight,
    dimensions: draft.dimensions,
  };
};

// Rút gọn bưu kiện vừa gửi thành một dòng trong biên bản phiên giao của tài xế
const toSessionItem = (shipment: ShipmentItem): SessionDropOffItem => ({
  id: shipment.id,
  trackingCode: shipment.trackingCode,
  receiverName: shipment.receiverName,
  receiverPhone: shipment.receiverPhone,
  apartment: shipment.apartment || "",
  tower: shipment.tower,
  lockerCode: shipment.lockerCode,
  lockerSize: shipment.lockerSize,
  carrier: shipment.carrier,
  timestamp: shipment.droppedOffAt || shipment.createdAt,
});

// Slice luồng gửi hàng của tài xế: tải trạm tủ và sơ đồ ngăn, đối soát cư dân, giữ chỗ ngăn và ghi lịch sử phiên giao
export const createDropOffSlice: LockerSliceCreator<DropOffSlice> = (set, get) => ({
  lockers: [],
  currentLocker: null,
  sessionDropOffHistory: [],
  lastCreatedPackage: null,
  depositToken: null,

  // Gọi API lấy thông tin trạm tủ theo mã định danh
  fetchLockerByCode: async (code: string) => {
    set({ isLoading: true, error: null });
    try {
      const locker = await lockerApi.getLockerByCode(normalizeLockerCode(code));
      set((state) => ({
        currentLocker: locker,
        isLoading: false,
        activeDraft: { ...state.activeDraft, lockerCode: locker.code },
      }));
      return locker;
    } catch (err) {
      set({ error: getErrorMessage(err, "Locker station not found"), isLoading: false });
      return null;
    }
  },

  // Gọi API lấy sơ đồ danh sách các ngăn tủ con thời gian thực
  fetchLockerBoxes: async (code: string) => {
    set({ isLoading: true, error: null });
    try {
      const boxes = await lockerApi.getLockerBoxes(normalizeLockerCode(code));
      const boxesList = Array.isArray(boxes) ? boxes : (boxes as any)?.boxes || [];
      const mapped = boxesList.map(mapBoxToLockerItem);
      set({ lockers: mapped, isLoading: false });
      return mapped;
    } catch (err) {
      set({
        error: getErrorMessage(err, "Unable to load compartment layout"),
        isLoading: false,
      });
      return [];
    }
  },

  // Gọi API đối soát số điện thoại cư dân trước khi bỏ hàng
  lookupReceiverPhone: async (phone: string, lockerCode?: string) => {
    const targetCode = lockerCode || get().activeDraft.lockerCode;
    try {
      const result = await lockerApi.lookupReceiver(phone, targetCode);
      if (result?.found) {
        get().updateDraft({
          receiverName: result.receiverName,
          apartment: result.apartment,
          isReceiverVerified: true,
        });
        return result;
      }
      return null;
    } catch {
      get().updateDraft({ isReceiverVerified: false });
      return null;
    }
  },

  // Gọi API gửi kiện hàng vào ngăn tủ (POST /packages/drop-off)
  submitDropOff: async () => {
    const draft = get().activeDraft;
    set({ isLoading: true, error: null });
    try {
      const boxNumber = parseInt(draft.selectedLockerCode, 10);
      // Mọi thông tin gửi lên đều phải có thật từ tài xế và đơn hàng, không tự điền giá trị thay thế
      assertDropOffReady(get(), boxNumber);
      const { shipperPhone, shipperName, shipperSessionToken } = get();

      const response = await packageApi.dropOffPackage({
        lockerCode: draft.lockerCode,
        receiverPhone: draft.receiverPhone,
        shipperPhone,
        shipperName: shipperName || undefined,
        carrierName: draft.carrier,
        boxNumber,
        boxSize: BOX_SIZE_MAP[draft.packageSize],
        trackingNumber: draft.trackingId.trim(),
        sessionToken: shipperSessionToken || undefined,
        note: draft.note?.trim() || undefined,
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
    } catch (err) {
      // Phiên tài xế bị máy chủ từ chối thì xóa phiên cũ để màn hình yêu cầu xác thực OTP lại
      if (getErrorStatus(err) === 403) {
        get().clearShipperSession();
      }
      set({ error: getErrorMessage(err, "Failed to start parcel deposit"), isLoading: false });
      throw err;
    }
  },

  // Hoàn tất đơn gửi hàng nội bộ trong phiên, ưu tiên dữ liệu bưu phẩm đã được server xác nhận bằng cảm biến
  completeCurrentDelivery: (confirmedPackage) => {
    const state = get();
    const newShipment = buildDeliveredShipment(
      state,
      confirmedPackage || state.lastCreatedPackage,
    );
    const selectedCode = state.activeDraft.selectedLockerCode;

    set((current) => ({
      shipments: [newShipment, ...current.shipments],
      sessionDropOffHistory: [toSessionItem(newShipment), ...current.sessionDropOffHistory],
      lockers: current.lockers.map((l) =>
        l.code === selectedCode ? { ...l, status: "OCCUPIED", hasPackage: true } : l,
      ),
    }));

    return newShipment;
  },

  // Đặt lại phiên giao hàng
  resetDropOffSession: () =>
    set({
      sessionDropOffHistory: [],
      activeDraft: DEFAULT_ACTIVE_DRAFT,
    }),
});
