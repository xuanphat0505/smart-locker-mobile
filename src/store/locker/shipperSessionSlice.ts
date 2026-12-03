import * as SecureStore from "expo-secure-store";
import { packageApi } from "@/apis";
import type { LockerSliceCreator, ShipperSessionSlice } from "./lockerStore.types";

const SHIPPER_PHONE_KEY = "SHIPPER_PHONE";
const SHIPPER_NAME_KEY = "SHIPPER_NAME";
const SHIPPER_TOKEN_KEY = "SHIPPER_TOKEN";

// Slice quản lý phiên giao hàng tin cậy của tài xế, lưu trong bộ nhớ an toàn để dùng lại giữa các lần mở app
export const createShipperSessionSlice: LockerSliceCreator<ShipperSessionSlice> = (
  set,
  get,
) => ({
  shipperPhone: "",
  shipperName: "",
  shipperSessionToken: "",
  isShipperVerified: false,

  // Cập nhật và lưu trữ phiên xác thực của tài xế vào bộ nhớ an toàn
  setShipperSession: (phone: string, token: string, name = "") => {
    set({
      shipperPhone: phone,
      shipperName: name,
      shipperSessionToken: token,
      isShipperVerified: true,
    });
    SecureStore.setItemAsync(SHIPPER_PHONE_KEY, phone).catch(() => {});
    SecureStore.setItemAsync(SHIPPER_NAME_KEY, name).catch(() => {});
    SecureStore.setItemAsync(SHIPPER_TOKEN_KEY, token).catch(() => {});
  },

  // Đăng xuất hoặc kết thúc phiên làm việc của tài xế
  clearShipperSession: () => {
    set({
      shipperPhone: "",
      shipperName: "",
      shipperSessionToken: "",
      isShipperVerified: false,
    });
    SecureStore.deleteItemAsync(SHIPPER_PHONE_KEY).catch(() => {});
    SecureStore.deleteItemAsync(SHIPPER_NAME_KEY).catch(() => {});
    SecureStore.deleteItemAsync(SHIPPER_TOKEN_KEY).catch(() => {});
  },

  // Khôi phục phiên giao hàng tin cậy của tài xế từ bộ nhớ thiết bị
  initShipperSession: async () => {
    try {
      const phone = await SecureStore.getItemAsync(SHIPPER_PHONE_KEY);
      const token = await SecureStore.getItemAsync(SHIPPER_TOKEN_KEY);
      const name = await SecureStore.getItemAsync(SHIPPER_NAME_KEY);
      if (phone && token) {
        set({
          shipperPhone: phone,
          shipperName: name || "",
          shipperSessionToken: token,
          isShipperVerified: true,
        });
      }
    } catch {}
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
});
