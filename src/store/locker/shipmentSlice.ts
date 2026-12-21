import { lockerApi, packageApi } from "@/apis";
import { getErrorMessage, isNetworkError } from "@/apis/client";
import { PackageStatus } from "@/constants/theme";
import { isSameShipmentList } from "@/utils/shipment-compare";
import {
  mapPackageDetailToShipmentItem,
  mapPackageToShipmentItem,
} from "@/utils/shipmentMapper";
import type { ShipmentItem } from "@/types/shipment.interface";
import type { LockerSliceCreator, ShipmentSlice } from "./lockerStore.types";

// Số bưu kiện tải mỗi lần khi phân trang danh sách
const SHIPMENTS_PAGE_SIZE = 20;

// Dựng bưu kiện vừa được mở tủ khi kiện không có sẵn trong danh sách cục bộ; trạng thái lấy từ máy chủ vì chỉ khi cảm biến xác nhận đã lấy hàng thì máy chủ mới chuyển sang đã nhận
const buildPickedUpFallback = (
  pkg: { _id: string; trackingNumber: string; status?: string; pickedUpAt?: string },
  boxNumber: number | undefined,
  otp: string,
): ShipmentItem => ({
  id: pkg._id,
  trackingCode: pkg.trackingNumber,
  title: "Parcel unlocked",
  senderName: "Smart Locker",
  receiverName: "Resident",
  receiverPhone: "",
  buildingName: "Smart Locker Station",
  tower: "Main lobby",
  lockerCode: String(boxNumber).padStart(2, "0"),
  lockerSize: "M",
  otpCode: otp,
  status: (pkg.status || "WAITING_FOR_PICKUP") as PackageStatus,
  createdAt: new Date().toISOString(),
  pickedUpAt: pkg.pickedUpAt,
  expiresInMinutes: 0,
  carrier: "Carrier",
});

// Slice danh sách bưu kiện của cư dân: phân trang, chi tiết kiện, kiểm tra trạm và nhận hàng bằng OTP
export const createShipmentSlice: LockerSliceCreator<ShipmentSlice> = (set, get) => ({
  shipments: [],
  shipmentCounts: null,
  shipmentsPage: 1,
  hasMoreShipments: false,
  isLoadingMoreShipments: false,

  // Gọi API lấy trang đầu danh sách kiện hàng của cư dân kèm số lượng theo trạng thái, đặt lại phân trang
  fetchMyPackages: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, counts, pagination } = await packageApi.getMyPackages(
        1,
        SHIPMENTS_PAGE_SIZE,
      );
      const mapped = data.map(mapPackageToShipmentItem);
      // Dữ liệu không đổi thì giữ nguyên mảng cũ để các màn hình danh sách không phải dựng lại
      const isUnchanged = isSameShipmentList(get().shipments, mapped);
      set({
        ...(isUnchanged ? {} : { shipments: mapped }),
        shipmentCounts: counts,
        shipmentsPage: 1,
        hasMoreShipments: pagination.hasNext,
        isLoading: false,
      });
      return mapped;
    } catch (err) {
      set({ error: getErrorMessage(err, "Unable to load parcel list"), isLoading: false });
      return [];
    }
  },

  // Tải thêm trang kế tiếp và nối vào danh sách hiện có, bỏ qua khi đang tải hoặc đã hết dữ liệu
  loadMoreMyPackages: async () => {
    const { hasMoreShipments, isLoadingMoreShipments, shipmentsPage } = get();
    if (!hasMoreShipments || isLoadingMoreShipments) return;

    set({ isLoadingMoreShipments: true });
    try {
      const nextPage = shipmentsPage + 1;
      const { data, counts, pagination } = await packageApi.getMyPackages(
        nextPage,
        SHIPMENTS_PAGE_SIZE,
      );
      const loadedIds = new Set(get().shipments.map((s) => s.id));
      const nextItems = data
        .map(mapPackageToShipmentItem)
        .filter((s) => !loadedIds.has(s.id));
      set((state) => ({
        shipments: [...state.shipments, ...nextItems],
        shipmentCounts: counts,
        shipmentsPage: nextPage,
        hasMoreShipments: pagination.hasNext,
        isLoadingMoreShipments: false,
      }));
    } catch {
      set({ isLoadingMoreShipments: false });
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
    } catch (err) {
      set({ error: getErrorMessage(err, "Unable to load parcel details") });
      return null;
    }
  },

  // Kiểm tra tình trạng kết nối phần cứng thời gian thực của trạm tủ
  checkStationHealth: async (code: string) => {
    try {
      return await lockerApi.getLockerHealth(code);
    } catch (err) {
      return {
        code,
        name: code,
        status: "OFFLINE" as const,
        isOnline: false,
        error: getErrorMessage(err, "Unable to check locker status"),
      };
    }
  },

  // Xác thực mã OTP nhận hàng tại trạm tủ
  verifyOtpAndUnlock: async (otp: string, lockerCode?: string, qrProofToken?: string) => {
    const targetCode = lockerCode || get().activeDraft.lockerCode || "";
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

      const pickedPkg = res?.package;
      if (pickedPkg) {
        // Chỉ đồng bộ trạng thái máy chủ trả về; trạng thái đã nhận và ngăn trống sẽ được cập nhật khi tải lại sau khi cảm biến xác nhận
        set((state) => ({
          shipments: state.shipments.map((s) =>
            s.id === pickedPkg._id
              ? {
                  ...s,
                  status: (pickedPkg.status || s.status) as PackageStatus,
                  pickedUpAt: pickedPkg.pickedUpAt,
                }
              : s,
          ),
        }));

        return (
          get().shipments.find((s) => s.id === pickedPkg._id) ||
          buildPickedUpFallback(pickedPkg, res.boxNumber, otp)
        );
      }
    } catch (err) {
      // Chỉ dùng dữ liệu cục bộ khi không liên lạc được máy chủ; máy chủ đã từ chối thì không được tự coi là đã nhận hàng
      const found = isNetworkError(err)
        ? get().shipments.find((s) => s.otpCode === otp)
        : undefined;
      if (found) {
        set((state) => ({
          shipments: state.shipments.map((s) =>
            s.id === found.id
              ? { ...s, status: "PICKED_UP", pickedUpAt: new Date().toISOString() }
              : s,
          ),
        }));
        return found;
      }
      const errorMessage = getErrorMessage(
        err,
        "Incorrect OTP or the parcel has already been collected",
      );
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
    return null;
  },
});
