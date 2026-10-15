// Một hãng vận chuyển trong sổ đăng ký: tên hiển thị lưu vào carrierName và mẫu nhận diện mã vận đơn
export interface CarrierRule {
  id: string;
  name: string;
  // Mẫu mã vận đơn chỉ dùng để gợi ý tự chọn hãng khi quét; không có mẫu thì hãng vẫn chọn được bằng tay
  trackingPattern?: RegExp;
  // Mã vận đơn mẫu lấy từ nhãn thật, dùng để đối chiếu khi kiểm tra
  example?: string;
}

// Sổ đăng ký hãng vận chuyển: thêm hãng mới chỉ cần thêm một mục, các màn hình và bộ quét tự nhận
export const CARRIER_REGISTRY: readonly CarrierRule[] = [
  {
    id: "spx",
    name: "Shopee Xpress",
    trackingPattern: /^SPXVN\d{12}$/,
    example: "SPXVN041254536738",
  },
  { id: "jt_express", name: "J&T Express" },
  { id: "ghtk", name: "GHTK" },
  { id: "ghn", name: "GHN" },
  { id: "viettel_post", name: "Viettel Post" },
  { id: "other", name: "Other" },
];
