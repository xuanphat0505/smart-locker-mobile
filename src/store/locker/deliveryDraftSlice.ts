import type {
  ActiveDeliveryDraft,
  HardwareStep,
  LockerSize,
} from "@/types/shipment.interface";
import type { DeliveryDraftSlice, LockerSliceCreator } from "./lockerStore.types";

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

// Slice quản lý bản nháp đơn đang gửi và bước tương tác phần cứng hiển thị trên giao diện
export const createDeliveryDraftSlice: LockerSliceCreator<DeliveryDraftSlice> = (set) => {
  // Gộp các trường mới vào bản nháp hiện tại
  const patchDraft = (data: Partial<ActiveDeliveryDraft>) =>
    set((state) => ({ activeDraft: { ...state.activeDraft, ...data } }));

  return {
    activeDraft: DEFAULT_ACTIVE_DRAFT,

    // Chọn một ngăn tủ con trên giao diện 2D
    selectLocker: (code: string) => patchDraft({ selectedLockerCode: code }),

    // Cập nhật kích thước mong muốn của kiện hàng
    setPackageSize: (size: LockerSize) => patchDraft({ packageSize: size }),

    // Đặt bước phần cứng Solenoid
    setHardwareStep: (step: HardwareStep) =>
      patchDraft({
        hardwareStep: step,
        isDoorOpen: step === 2 || step === 3,
        isPackageDetected: step >= 3,
      }),

    // Cập nhật từng trường trong bản nháp bưu kiện
    updateDraft: (data: Partial<ActiveDeliveryDraft>) => patchDraft(data),

    // Cập nhật bước tương tác phần cứng tự động theo cảm biến Socket
    setHardwareStepBySensor: (step, isDoorOpen, isPackageDetected) =>
      patchDraft({
        hardwareStep: step,
        isDoorOpen: typeof isDoorOpen === "boolean" ? isDoorOpen : step === 2 || step === 3,
        isPackageDetected:
          typeof isPackageDetected === "boolean" ? isPackageDetected : step >= 3,
      }),

    // Mô phỏng tiến trình phần cứng chuyển bước
    simulateHardwareNextStep: () =>
      set((state) => {
        const nextStep = Math.min(state.activeDraft.hardwareStep + 1, 4) as HardwareStep;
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
    resetActiveDraft: () => set({ activeDraft: DEFAULT_ACTIVE_DRAFT }),

    // Chuẩn bị đơn gửi hàng tiếp theo trong cùng phiên làm việc (giữ nguyên trạm tủ, hãng vận chuyển)
    prepareNextDelivery: () =>
      patchDraft({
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
      }),
  };
};
