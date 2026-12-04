import { create } from "zustand";
import type { LockerStoreState } from "./locker/lockerStore.types";
import { createShipperSessionSlice } from "./locker/shipperSessionSlice";
import { createDeliveryDraftSlice } from "./locker/deliveryDraftSlice";
import { createDropOffSlice } from "./locker/dropOffSlice";
import { createShipmentSlice } from "./locker/shipmentSlice";

// Giữ đường dẫn import cũ để các màn hình dùng kiểu dữ liệu từ store không phải đổi
export type {
  ActiveDeliveryDraft,
  LockerItem,
  LockerSize,
  LockerState,
  LockerStation,
  SessionDropOffItem,
  ShipmentItem,
  ShipperManifestItem,
} from "@/types/shipment.interface";
export type { LockerStoreState } from "./locker/lockerStore.types";
export { DEFAULT_ACTIVE_DRAFT } from "./locker/deliveryDraftSlice";

// Store tủ khóa gộp từ các slice theo nghiệp vụ: phiên tài xế, bản nháp gửi hàng, luồng gửi hàng và danh sách bưu kiện
export const useLockerStore = create<LockerStoreState>()((...args) => ({
  isLoading: false,
  error: null,
  ...createShipperSessionSlice(...args),
  ...createDeliveryDraftSlice(...args),
  ...createDropOffSlice(...args),
  ...createShipmentSlice(...args),
}));

// Xóa phiên tài xế đã lưu và đưa store tủ khóa về trạng thái ban đầu, dùng khi đăng xuất để người dùng sau không thấy dữ liệu của người trước
export const resetLockerStore = (): void => {
  useLockerStore.getState().clearShipperSession();
  useLockerStore.setState(useLockerStore.getInitialState(), true);
};
